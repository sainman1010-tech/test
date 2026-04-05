import { useState, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { db, auth } from '../firebase';
import { doc, runTransaction, collection, serverTimestamp } from 'firebase/firestore';
import { GoogleGenAI, Modality } from "@google/genai";

enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo: auth.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export default function TransactionConfirm() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, userData } = useAuth();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [purchasedCode, setPurchasedCode] = useState<string | null>(null);

  const amount = location.state?.amount || 0;
  const type = location.state?.type || 'send'; // 'send', 'deposit', 'withdraw', 'payment', 'card_apply'
  const subType = location.state?.subType;
  const gameId = location.state?.gameId;
  const pinIndex = location.state?.pinIndex;
  const recipient = location.state?.recipient;
  const billerName = location.state?.billerName || 'Kurum';
  const paymentMethod = location.state?.paymentMethod;
  const cardLastFour = location.state?.cardLastFour;
  const autoConfirmed = location.state?.autoConfirmed || false;

  useEffect(() => {
    if (autoConfirmed) {
      setSuccess(true);
      playSuccessVoice();
      setTimeout(() => navigate('/'), 4000);
    }
  }, [autoConfirmed]);

  const playSuccessVoice = async () => {
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Say cheerfully: İşlem başarıyla tamamlandı. ${amount > 0 ? amount + ' Türk Lirası' : ''} Papara ile harcadıkça kazanmaya devam et!` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        const binaryString = window.atob(base64Audio);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        
        const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
        const arrayBuffer = bytes.buffer;
        
        // PCM 16-bit is 2 bytes per sample
        const pcmData = new Int16Array(arrayBuffer);
        const float32Data = new Float32Array(pcmData.length);
        
        // Normalize to [-1, 1]
        for (let i = 0; i < pcmData.length; i++) {
          float32Data[i] = pcmData[i] / 32768.0;
        }
        
        const audioBuffer = audioContext.createBuffer(1, float32Data.length, 24000);
        audioBuffer.getChannelData(0).set(float32Data);
        
        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);
        source.start();
      }
    } catch (error) {
      console.error('TTS Error:', error);
    }
  };

  const handleConfirm = async () => {
    if (!user || !userData) return;
    if (type !== 'card_apply' && amount <= 0) return;
    
    setLoading(true);
    setError(null);

    try {
      let codeToDisplay: string | null = null;

      await runTransaction(db, async (transaction) => {
        const userRef = doc(db, 'users', user.uid);
        const settingsRef = doc(db, 'system', 'settings');
        const feesLimitsRef = doc(db, 'system_settings', 'fees_limits');

        // 1. PERFORM ALL READS FIRST
        const [userDoc, settingsDoc, feesLimitsDoc] = await Promise.all([
          transaction.get(userRef),
          transaction.get(settingsRef),
          transaction.get(feesLimitsRef)
        ]);

        if (!userDoc.exists()) {
          throw new Error("Kullanıcı bulunamadı!");
        }

        const userData = userDoc.data();
        const isVerified = userData.isVerified === true || userData.isVerified === 'true';
        const currentBalance = userData.balance || 0;
        const feesLimitsData = feesLimitsDoc.exists() ? feesLimitsDoc.data() : {};
        const userLimits = isVerified ? (feesLimitsData.verified || {}) : (feesLimitsData.unverified || {});

        // Conditional reads
        let gameDoc = null;
        if (subType === 'game_pin' && gameId) {
          gameDoc = await transaction.get(doc(db, 'game_pins', gameId));
        }

        let recipientDoc = null;
        if (type === 'send' && recipient) {
          recipientDoc = await transaction.get(doc(db, 'users', recipient.uid));
        }

        // 2. LOGIC AND VALIDATION
        const today = new Date().toISOString().split('T')[0];
        const thisMonth = today.substring(0, 7);
        const lastReset = userData.lastLimitResetDate || '';

        // Reset limits if needed
        let dailySend = userData.dailySendUsed || 0;
        let monthlySend = userData.monthlySendUsed || 0;
        let dailyDeposit = userData.dailyDepositUsed || 0;
        let monthlyDeposit = userData.monthlyDepositUsed || 0;
        let dailyWithdraw = userData.dailyWithdrawUsed || 0;
        let monthlyWithdraw = userData.monthlyWithdrawUsed || 0;

        if (lastReset !== today) {
          dailySend = 0;
          dailyDeposit = 0;
          dailyWithdraw = 0;
        }
        if (lastReset.substring(0, 7) !== thisMonth) {
          monthlySend = 0;
          monthlyDeposit = 0;
          monthlyWithdraw = 0;
        }

        if (settingsDoc.exists()) {
          const settings = settingsDoc.data();
          
          // STRICT SECURITY: Unverified users can ONLY deposit
          if (!isVerified && type !== 'deposit') {
            throw new Error("Bu işlemi gerçekleştirmek için hesabınızı doğrulamanız gerekmektedir. Onaysız hesaplar sadece para yatırabilir.");
          }

          if (type === 'deposit') {
            if (settings.minDeposit && amount < settings.minDeposit) throw new Error(`Min deposit: ${settings.minDeposit} ₺`);
            if (settings.maxDeposit && amount > settings.maxDeposit) throw new Error(`Max deposit: ${settings.maxDeposit} ₺`);
            if (dailyDeposit + amount > (userLimits.dailyDepositLimit || 10000)) throw new Error("Günlük para yatırma limitini aştınız.");
            if (monthlyDeposit + amount > (userLimits.monthlyDepositLimit || 50000)) throw new Error("Aylık para yatırma limitini aştınız.");
            if (userLimits.maxBalance && (currentBalance + amount) > userLimits.maxBalance) throw new Error(`Maksimum bakiye limitini (${userLimits.maxBalance} ₺) aşıyorsunuz.`);
          } else if (type === 'withdraw') {
            const canWithdraw = isVerified 
              ? (userLimits.canWithdrawMoney !== false) 
              : (userLimits.canWithdrawMoney === true);

            if (!canWithdraw) {
              throw new Error(isVerified 
                ? "Hesabınız para çekimine geçici olarak kapatılmıştır. Lütfen destek ile iletişime geçin." 
                : "Hesabınız para çekimine kapalıdır. Lütfen hesabınızı doğrulayın.");
            }
            if (settings.minWithdraw && amount < settings.minWithdraw) throw new Error(`Min withdraw: ${settings.minWithdraw} ₺`);
            if (settings.maxWithdraw && amount > settings.maxWithdraw) throw new Error(`Max withdraw: ${settings.maxWithdraw} ₺`);
            if (dailyWithdraw + amount > (userLimits.dailyWithdrawLimit || 5000)) throw new Error("Günlük para çekme limitini aştınız.");
            if (monthlyWithdraw + amount > (userLimits.monthlyWithdrawLimit || 20000)) throw new Error("Aylık para çekme limitini aştınız.");
          } else if (type === 'payment' || type === 'send') {
            // If verified, default canSendMoney to true if not explicitly false
            // If unverified, default canSendMoney to false if not explicitly true
            const canSend = isVerified 
              ? (userLimits.canSendMoney !== false) 
              : (userLimits.canSendMoney === true);

            if (!canSend) {
              throw new Error(isVerified 
                ? "Hesabınız para gönderimine geçici olarak kapatılmıştır. Lütfen destek ile iletişime geçin." 
                : "Hesabınız para gönderimine kapalıdır. Lütfen hesabınızı doğrulayın.");
            }
            if (settings.minPayment && amount < settings.minPayment) throw new Error(`Min payment: ${settings.minPayment} ₺`);
            if (settings.maxPayment && amount > settings.maxPayment) throw new Error(`Max payment: ${settings.maxPayment} ₺`);
            if (dailySend + amount > (userLimits.dailySendLimit || 50000)) throw new Error("Günlük para gönderme limitini aştınız.");
            if (monthlySend + amount > (userLimits.monthlySendLimit || 250000)) throw new Error("Aylık para gönderme limitini aştınız.");
          }
        }

        if (type === 'send' || type === 'withdraw' || type === 'payment') {
          if (currentBalance < amount) {
            throw new Error("Yetersiz bakiye.");
          }
        }

        // Game Pin Validation
        if (subType === 'game_pin' && gameId) {
          if (!gameDoc || !gameDoc.exists()) {
            throw new Error("Oyun bulunamadı!");
          }
          const gameData = gameDoc.data();
          const pin = gameData.pins?.[pinIndex];
          if (!pin) {
            throw new Error("Seçilen paket bulunamadı!");
          }
          if (pin.price !== amount) {
            throw new Error(`Geçersiz tutar! Bu paket için ödenmesi gereken tutar ${pin.price} ₺'dir.`);
          }
          if (pin.code) {
            codeToDisplay = pin.code;
          }
        }

        // Recipient Validation
        let recipientData = null;
        if (type === 'send' && recipient) {
          if (!recipientDoc || !recipientDoc.exists()) {
            throw new Error("Alıcı bulunamadı!");
          }
          recipientData = recipientDoc.data();
          const recipientBalance = recipientData.balance || 0;
          const recipientIsVerified = recipientData.isVerified === true || recipientData.isVerified === 'true';
          const recipientLimits = recipientIsVerified ? (feesLimitsData.verified || {}) : (feesLimitsData.unverified || {});

          if (recipientLimits.canReceiveMoney === false) {
            throw new Error("Alıcının hesabı para alımına kapalıdır.");
          }

          if (recipientLimits.maxBalance && (recipientBalance + amount) > recipientLimits.maxBalance) {
            throw new Error("Alıcının bakiye limiti bu transfer için yetersiz.");
          }
        }

        // 3. PERFORM ALL WRITES AT THE END
        const userUpdates: any = { 
          lastLimitResetDate: today 
        };

        if (type === 'deposit') {
          userUpdates.balance = currentBalance + amount;
          userUpdates.dailyDepositUsed = dailyDeposit + amount;
          userUpdates.monthlyDepositUsed = monthlyDeposit + amount;
        } else if (type === 'withdraw') {
          userUpdates.balance = currentBalance - amount;
          userUpdates.dailyWithdrawUsed = dailyWithdraw + amount;
          userUpdates.monthlyWithdrawUsed = monthlyWithdraw + amount;
        } else if (type === 'send' || type === 'payment') {
          userUpdates.balance = currentBalance - amount;
          userUpdates.dailySendUsed = dailySend + amount;
          userUpdates.monthlySendUsed = monthlySend + amount;
        }

        transaction.update(userRef, userUpdates);

        if (type === 'send' && recipient && recipientData) {
          const recipientRef = doc(db, 'users', recipient.uid);
          const recipientBalance = recipientData.balance || 0;

          // Update sender transaction history
          const senderTxRef = doc(collection(db, 'transactions'));
          transaction.set(senderTxRef, {
            userId: user.uid,
            type: 'send',
            amount: amount,
            title: recipient.displayName || 'Para Gönderimi',
            description: `${recipient.accountNumber} nolu hesaba gönderildi`,
            recipientId: recipient.uid,
            status: 'completed',
            icon: 'arrow_upward',
            createdAt: serverTimestamp()
          });

          // Create notification for sender
          const senderNotifRef = doc(collection(db, 'notifications'));
          transaction.set(senderNotifRef, {
            userId: user.uid,
            title: 'Para Gönderildi',
            message: `${recipient.displayName} adlı kullanıcıya ${amount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺ gönderildi.`,
            type: 'payment',
            read: false,
            createdAt: serverTimestamp()
          });

          // Update recipient
          transaction.update(recipientRef, { balance: recipientBalance + amount });
          const recipientTxRef = doc(collection(db, 'transactions'));
          transaction.set(recipientTxRef, {
            userId: recipient.uid,
            type: 'deposit',
            amount: amount,
            title: userData.displayName || 'Gelen Transfer',
            description: `${userData.accountNumber} nolu hesaptan geldi`,
            senderId: user.uid,
            status: 'completed',
            icon: 'arrow_downward',
            createdAt: serverTimestamp()
          });

          // Create notification for recipient
          const recipientNotifRef = doc(collection(db, 'notifications'));
          transaction.set(recipientNotifRef, {
            userId: recipient.uid,
            title: 'Para Transferi Geldi',
            message: `${userData.displayName || 'Bir kullanıcı'} sana ${amount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺ gönderildi.`,
            type: 'payment',
            read: false,
            createdAt: serverTimestamp()
          });
        } else if (type === 'card_apply') {
          const newTransactionRef = doc(collection(db, 'transactions'));
          transaction.set(newTransactionRef, {
            userId: user.uid,
            type: 'card_apply',
            amount: 0,
            title: location.state?.title || 'Kart Başvurusu',
            status: 'completed',
            icon: 'credit_card',
            createdAt: serverTimestamp()
          });

          const userNotifRef = doc(collection(db, 'notifications'));
          transaction.set(userNotifRef, {
            userId: user.uid,
            title: 'Kart Başvurusu Alındı',
            message: `${location.state?.title || 'Kart'} başvurunuz başarıyla alındı. En kısa sürede adresinize teslim edilecektir.`,
            type: 'info',
            read: false,
            createdAt: serverTimestamp()
          });
        } else {
          // Non-transfer transactions (deposit, withdraw, payment)
          const newTransactionRef = doc(collection(db, 'transactions'));
          transaction.set(newTransactionRef, {
            userId: user.uid,
            type: type,
            amount: amount,
            title: type === 'deposit' ? 'Para Yatırma' : type === 'payment' ? 'Fatura Ödeme' : 'Para Çekme',
            description: type === 'deposit' ? (paymentMethod === 'google-pay' ? 'Google Pay ile yatırıldı' : (cardLastFour ? `**** ${cardLastFour} kart ile yatırıldı` : 'Kart ile yatırıldı')) : '',
            status: 'completed',
            icon: type === 'deposit' ? 'arrow_downward' : type === 'payment' ? 'receipt_long' : 'account_balance_wallet',
            createdAt: serverTimestamp()
          });

          // Create notification for user
          const userNotifRef = doc(collection(db, 'notifications'));
          transaction.set(userNotifRef, {
            userId: user.uid,
            title: type === 'deposit' ? 'Para Yatırıldı' : type === 'payment' ? 'Ödeme Yapıldı' : 'Para Çekildi',
            message: type === 'deposit' ? `${amount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺ hesabına yatırıldı.` :
                     type === 'payment' ? `${billerName} kurumuna ${amount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺ ödeme yapıldı.` :
                     `${amount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺ hesabından çekildi.`,
            type: 'payment',
            read: false,
            createdAt: serverTimestamp()
          });
        }
      });

      if (codeToDisplay) {
        setPurchasedCode(codeToDisplay);
      }
      setSuccess(true);
      playSuccessVoice();
      // If it's a game pin, don't navigate away too fast so user can see the code
      const delay = subType === 'game_pin' ? 15000 : 3000;
      setTimeout(() => navigate('/'), delay);
    } catch (err: any) {
      console.error('Transaction failed: ', err);
      if (err.message.includes('permission')) {
        handleFirestoreError(err, OperationType.WRITE, 'transactions/users');
      } else {
        setError(err.message || "İşlem başarısız oldu.");
      }
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-surface text-on-surface min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <div className="w-32 h-32 bg-primary/20 rounded-full flex items-center justify-center mb-8 relative">
          <div className="absolute inset-0 bg-primary/10 rounded-full animate-ping opacity-75"></div>
          <span className="material-symbols-outlined text-primary text-6xl" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
        </div>
        <h2 className="text-3xl font-bold mb-4">İşlem Tamam!</h2>
        
        {purchasedCode && (
          <div className="w-full max-w-xs bg-[#FDFF9D]/10 border border-[#FDFF9D]/20 p-6 rounded-3xl mb-8">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#FDFF9D] mb-4">OYUN PİNİ / KODUNUZ</p>
            <div className="bg-black/40 p-4 rounded-2xl border border-white/5 flex items-center justify-between">
              <code className="text-xl font-mono font-bold tracking-wider text-white select-all">{purchasedCode}</code>
              <button 
                onClick={() => {
                  navigator.clipboard.writeText(purchasedCode);
                }}
                className="p-2 hover:bg-white/5 rounded-xl transition-colors"
              >
                <span className="material-symbols-outlined text-sm text-[#FDFF9D]">content_copy</span>
              </button>
            </div>
            <p className="text-[10px] text-gray-500 mt-4 leading-relaxed">
              Bu kodu ilgili oyunun veya platformun "Kodu Kullan" sayfasında aktifleştirebilirsiniz.
            </p>
          </div>
        )}

        <p className="text-on-surface-variant leading-relaxed mb-12">
          {type === 'send' ? `${recipient?.displayName} adlı kullanıcıya` : 
           type === 'payment' ? `${billerName} kurumuna` : 
           type === 'card_apply' ? `${location.state?.title} için` : ''} 
          {type === 'card_apply' ? ' başvurunuz' : ` ${amount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺`} başarıyla {type === 'card_apply' ? 'alındı' : 'tamamlandı'}.
        </p>
        <div className="w-full max-w-xs bg-surface-container-low p-6 rounded-2xl border border-outline-variant/10">
          <p className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant mb-2">İŞLEM ÖZETİ</p>
          {amount > 0 && (
            <div className="flex justify-between items-center mb-2">
              <span className="text-xs text-on-surface-variant">Tutar</span>
              <span className="font-bold">{amount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</span>
            </div>
          )}
          <div className="flex justify-between items-center">
            <span className="text-xs text-on-surface-variant">Tarih</span>
            <span className="font-bold">{new Date().toLocaleDateString('tr-TR')}</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">İşlem Onayı</h1>
          </div>
        </div>
      </header>

      <main className="flex-grow px-6 py-8 max-w-md mx-auto w-full flex flex-col">
        <div className="flex flex-col items-center justify-center mb-10 mt-4">
          <div className="w-20 h-20 bg-primary/20 rounded-full flex items-center justify-center mb-6 relative">
            <div className="absolute inset-0 bg-primary/10 rounded-full animate-ping opacity-75"></div>
            <span className="material-symbols-outlined text-primary text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>
              {type === 'card_apply' ? 'credit_card' : 'check_circle'}
            </span>
          </div>
          <p className="text-on-surface-variant text-sm font-medium mb-1">
            {type === 'send' ? 'Gönderilecek Tutar' : type === 'deposit' ? 'Yatırılacak Tutar' : type === 'payment' ? 'Ödenecek Tutar' : type === 'card_apply' ? 'İşlem' : 'Çekilecek Tutar'}
          </p>
          {type !== 'card_apply' ? (
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-bold tracking-tighter">
                {amount.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </span>
              <span className="text-xl font-medium text-on-surface-variant">₺</span>
            </div>
          ) : (
            <span className="text-2xl font-bold tracking-tight text-center px-4">{location.state?.title}</span>
          )}
        </div>

        {error && (
          <div className="bg-error/20 text-error p-4 rounded-lg mb-6 text-center text-sm font-bold">
            {error}
          </div>
        )}

        <div className="bg-surface-container-low rounded-2xl p-6 mb-8 border border-outline-variant/20">
          {type === 'send' && recipient && (
            <div className="flex items-center gap-4 mb-6 pb-6 border-b border-outline-variant/20">
              <div className="w-12 h-12 rounded-full overflow-hidden bg-surface-container-highest flex items-center justify-center">
                {recipient.photoURL ? (
                  <img alt="Recipient" className="w-full h-full object-cover" src={recipient.photoURL}/>
                ) : (
                  <span className="material-symbols-outlined text-on-surface-variant">person</span>
                )}
              </div>
              <div>
                <p className="text-xs text-on-surface-variant font-medium mb-1 uppercase tracking-wider">ALICI</p>
                <p className="font-bold text-lg">{recipient.displayName}</p>
                <p className="text-[10px] text-on-surface-variant font-medium">Papara No: {recipient.accountNumber}</p>
              </div>
            </div>
          )}

          <div className="space-y-4">
            <div className="flex justify-between items-center">
              <span className="text-on-surface-variant text-sm">İşlem Ücreti</span>
              <span className="font-bold text-sm">Ücretsiz</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-on-surface-variant text-sm">İşlem Zamanı</span>
              <span className="font-bold text-sm">Anında</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-on-surface-variant text-sm">Ödeme Yöntemi</span>
              <span className="font-bold text-sm">
                {paymentMethod === 'google-pay' ? 'Google Pay' : 
                 paymentMethod === 'card' ? (cardLastFour ? `Kart (**** ${cardLastFour})` : 'Kart') : 
                 'Papara Bakiye'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-on-surface-variant text-sm">Açıklama</span>
              <span className="font-bold text-sm text-right max-w-[60%] truncate">
                {type === 'send' ? 'Para Transferi' : type === 'deposit' ? 'Hesaba Para Yatırma' : type === 'payment' ? 'Fatura Ödemesi' : type === 'card_apply' ? 'Yeni Kart Başvurusu' : 'Hesaptan Para Çekme'}
              </span>
            </div>
          </div>
        </div>

        <div className="mt-auto space-y-3">
          <button 
            onClick={handleConfirm} 
            disabled={loading}
            className={`w-full py-4 rounded-full font-bold text-center block transition-all ${loading ? 'bg-surface-container-highest text-on-surface-variant opacity-50 pointer-events-none' : 'bg-primary text-on-primary hover:bg-primary/90 active:scale-[0.98]'}`}
          >
            {loading ? 'İşleniyor...' : (paymentMethod === 'google-pay' ? 'Google Pay ile Onayla' : 'Onayla ve İşlemi Tamamla')}
          </button>
          <button onClick={() => navigate(-1)} className="w-full bg-surface-container-high text-on-surface py-4 rounded-full font-bold text-center block hover:bg-surface-container-highest transition-colors active:scale-[0.98]">
            Vazgeç
          </button>
        </div>
      </main>
    </div>
  );
}
