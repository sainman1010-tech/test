import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../firebase';
import { doc, runTransaction, collection, serverTimestamp, onSnapshot } from 'firebase/firestore';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';
import { CreditCard, Smartphone, ShieldCheck, AlertCircle, CheckCircle2 } from 'lucide-react';
import GooglePayButton from '@google-pay/button-react';

export default function CardDeposit() {
  const navigate = useNavigate();
  const { userData } = useAuth();
  const [cardNumber, setCardNumber] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardHolder, setCardHolder] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'google-pay'>('google-pay');
  const [systemSettings, setSystemSettings] = useState<any>(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'system', 'settings'), (doc) => {
      if (doc.exists()) {
        setSystemSettings(doc.data());
      }
    });
    return () => unsubscribe();
  }, []);

  const [show3DSecure, setShow3DSecure] = useState(false);

  const handleDeposit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    
    const depositAmount = parseFloat(amount);
    if (isNaN(depositAmount) || depositAmount <= 0) {
      setError('Lütfen geçerli bir tutar girin.');
      return;
    }

    if (paymentMethod === 'card' && (!cardNumber || !expiryDate || !cvv)) {
      setError('Lütfen tüm kart bilgilerini doldurun.');
      return;
    }

    setLoading(true);
    setError(null);

    if (paymentMethod === 'google-pay') {
      // Real Google Pay button handles its own click
      setLoading(false);
    } else {
      setTimeout(() => {
        setLoading(false);
        setShow3DSecure(true);
      }, 1500);
    }
  };

  const handleFinalConfirm = async (method: 'card' | 'google-pay', paymentData?: any) => {
    if (!auth.currentUser || !userData) return;
    const depositAmount = parseFloat(amount);
    setLoading(true);
    
    try {
      await runTransaction(db, async (transaction) => {
        const userRef = doc(db, 'users', auth.currentUser!.uid);
        const userDoc = await transaction.get(userRef);

        if (!userDoc.exists()) {
          throw new Error("Kullanıcı bulunamadı!");
        }

        const currentBalance = userDoc.data().balance || 0;
        const newBalance = currentBalance + depositAmount;

        transaction.update(userRef, { balance: newBalance });

        const newTransactionRef = doc(collection(db, 'transactions'));
        transaction.set(newTransactionRef, {
          userId: auth.currentUser!.uid,
          type: 'deposit',
          amount: depositAmount,
          title: 'Para Yatırma',
          description: method === 'google-pay' ? 'Google Pay ile yatırıldı' : `**** ${cardNumber.slice(-4)} kart ile yatırıldı`,
          status: 'completed',
          icon: 'arrow_downward',
          createdAt: serverTimestamp(),
          paymentDetails: paymentData ? {
            method: 'google-pay',
            token: paymentData.paymentMethodData.tokenizationData.token
          } : undefined
        });

        // Create notification for user
        const userNotifRef = doc(collection(db, 'notifications'));
        transaction.set(userNotifRef, {
          userId: auth.currentUser!.uid,
          title: 'Para Yatırıldı',
          message: `${depositAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺ hesabına yatırıldı.`,
          type: 'payment',
          read: false,
          createdAt: serverTimestamp()
        });
      });

      setShow3DSecure(false);
      
      // Navigate to a success state in TransactionConfirm or a new success page
      navigate('/transaction-confirm', { 
        state: { 
          type: 'deposit', 
          amount: depositAmount, 
          title: 'İşlem Başarılı',
          description: method === 'card' 
            ? `${cardNumber.slice(-4)} son haneli kart ile yatırıldı.` 
            : 'Google Pay ile yatırıldı.',
          paymentMethod: method,
          cardLastFour: method === 'card' ? cardNumber.slice(-4) : undefined,
          autoConfirmed: true
        } 
      });
    } catch (err: any) {
      console.error('Transaction failed: ', err);
      setError(err.message || "İşlem başarısız oldu.");
    } finally {
      setLoading(false);
    }
  };

  const formatCardNumber = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    const matches = v.match(/\d{4,16}/g);
    const match = (matches && matches[0]) || '';
    const parts = [];
    for (let i = 0, len = match.length; i < len; i += 4) {
      parts.push(match.substring(i, i + 4));
    }
    return parts.length ? parts.join(' ') : v;
  };

  const formatExpiryDate = (value: string) => {
    const v = value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    if (v.length >= 2) {
      return v.substring(0, 2) + '/' + v.substring(2, 4);
    }
    return v;
  };

  const getCardType = (number: string) => {
    if (number.startsWith('4')) return 'Visa';
    if (number.startsWith('5')) return 'Mastercard';
    return 'Kart';
  };

  return (
    <div className="bg-[#0E0E0E] text-white min-h-screen pb-10 font-['Inter']">
      <header className="bg-[#0E0E0E]/80 backdrop-blur-xl sticky top-0 z-50 border-b border-white/5">
        <div className="flex justify-between items-center px-6 py-4 max-w-2xl mx-auto">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/5 transition-all active:scale-90">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-lg font-bold tracking-tight">Para Yatır</h1>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-md mx-auto">
        <div className="mb-8">
          <h2 className="text-2xl font-black tracking-tighter mb-2">Yöntem Seçin</h2>
          <p className="text-gray-500 text-sm">Bakiyenizi anında yüklemek için bir yöntem seçin.</p>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-8">
          <button 
            disabled={systemSettings?.cardPaymentEnabled === false}
            onClick={() => setPaymentMethod('card')}
            className={`p-4 rounded-3xl border-2 transition-all flex flex-col items-center gap-3 ${
              systemSettings?.cardPaymentEnabled === false 
                ? 'border-white/5 bg-white/5 opacity-40 cursor-not-allowed' 
                : paymentMethod === 'card' 
                  ? 'border-[#FDFF9D] bg-[#FDFF9D]/5' 
                  : 'border-white/5 bg-white/5 opacity-60'
            }`}
          >
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              systemSettings?.cardPaymentEnabled === false 
                ? 'bg-white/10' 
                : paymentMethod === 'card' 
                  ? 'bg-[#FDFF9D] text-black' 
                  : 'bg-white/10'
            }`}>
              <CreditCard size={24} />
            </div>
            <div className="flex flex-col items-center">
              <span className="text-[10px] font-bold uppercase tracking-widest">Banka/Kredi</span>
              {systemSettings?.cardPaymentEnabled === false && (
                <span className="text-[8px] text-red-500 font-bold uppercase mt-1">Deaktif</span>
              )}
            </div>
          </button>

          <button 
            disabled={systemSettings?.googlePayEnabled === false}
            onClick={() => setPaymentMethod('google-pay')}
            className={`p-4 rounded-3xl border-2 transition-all flex flex-col items-center gap-3 ${
              systemSettings?.googlePayEnabled === false 
                ? 'border-white/5 bg-white/5 opacity-40 cursor-not-allowed' 
                : paymentMethod === 'google-pay' 
                  ? 'border-[#FDFF9D] bg-[#FDFF9D]/5' 
                  : 'border-white/5 bg-white/5 opacity-60'
            }`}
          >
            <div className={`w-12 h-12 rounded-2xl flex items-center justify-center ${
              systemSettings?.googlePayEnabled === false 
                ? 'bg-white/10' 
                : paymentMethod === 'google-pay' 
                  ? 'bg-[#FDFF9D] text-black' 
                  : 'bg-white/10'
            }`}>
              <Smartphone size={24} />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-widest">Google Pay</span>
          </button>
        </div>

        <form onSubmit={handleDeposit} className="space-y-6">
          <AnimatePresence mode="wait">
            {paymentMethod === 'card' ? (
              <motion.div 
                key="card-form"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="space-y-6"
              >
                {/* Card Preview */}
                <div className="relative h-48 w-full bg-gradient-to-br from-[#FDFF9D]/20 to-[#FDFF9D]/5 rounded-[2rem] p-8 border border-white/10 overflow-hidden shadow-2xl">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-[#FDFF9D]/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
                  <div className="flex justify-between items-start mb-8">
                    <div className="w-12 h-8 bg-white/10 rounded-md backdrop-blur-sm"></div>
                    <span className="text-[#FDFF9D] font-black italic text-xl">{getCardType(cardNumber)}</span>
                  </div>
                  <div className="space-y-4">
                    <p className="text-xl font-mono tracking-[0.2em] text-white/90">
                      {cardNumber || '•••• •••• •••• ••••'}
                    </p>
                    <div className="flex justify-between items-end">
                      <div>
                        <p className="text-[8px] text-white/40 uppercase tracking-widest mb-1">KART SAHİBİ</p>
                        <p className="text-xs font-bold uppercase tracking-wider">{cardHolder || 'AD SOYAD'}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[8px] text-white/40 uppercase tracking-widest mb-1">VALİD THRU</p>
                        <p className="text-xs font-bold">{expiryDate || 'MM/YY'}</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-white/5 p-6 rounded-[2.5rem] border border-white/5 space-y-5">
                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] px-1">KART SAHİBİ</label>
                    <input 
                      type="text" 
                      placeholder="Ad Soyad"
                      value={cardHolder}
                      onChange={(e) => setCardHolder(e.target.value)}
                      required={paymentMethod === 'card'}
                      className="w-full bg-white/5 border-none rounded-2xl py-4 px-5 text-white placeholder:text-white/10 outline-none focus:ring-2 focus:ring-[#FDFF9D]/40 transition-all uppercase"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] px-1">KART NUMARASI</label>
                    <input 
                      type="text" 
                      placeholder="0000 0000 0000 0000"
                      value={cardNumber}
                      onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                      maxLength={19}
                      required={paymentMethod === 'card'}
                      className="w-full bg-white/5 border-none rounded-2xl py-4 px-5 text-white placeholder:text-white/10 outline-none focus:ring-2 focus:ring-[#FDFF9D]/40 font-mono tracking-widest text-lg transition-all"
                    />
                  </div>

                  <div className="flex gap-4">
                    <div className="flex-1 space-y-2">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] px-1">SON KULLANMA</label>
                      <input 
                        type="text" 
                        placeholder="AA/YY"
                        value={expiryDate}
                        onChange={(e) => setExpiryDate(formatExpiryDate(e.target.value))}
                        maxLength={5}
                        required={paymentMethod === 'card'}
                        className="w-full bg-white/5 border-none rounded-2xl py-4 px-5 text-white placeholder:text-white/10 outline-none focus:ring-2 focus:ring-[#FDFF9D]/40 font-mono tracking-widest text-center transition-all"
                      />
                    </div>
                    <div className="flex-1 space-y-2">
                      <label className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] px-1">CVV</label>
                      <input 
                        type="password" 
                        placeholder="•••"
                        value={cvv}
                        onChange={(e) => setCvv(e.target.value.replace(/[^0-9]/g, ''))}
                        maxLength={3}
                        required={paymentMethod === 'card'}
                        className="w-full bg-white/5 border-none rounded-2xl py-4 px-5 text-white placeholder:text-white/10 outline-none focus:ring-2 focus:ring-[#FDFF9D]/40 font-mono tracking-widest text-center transition-all"
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            ) : (
              <motion.div 
                key="google-pay-info"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="bg-white/5 p-8 rounded-[2.5rem] border border-white/5 text-center space-y-4"
              >
                <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-2">
                  <img src="https://www.gstatic.com/images/branding/googlelogo/2x/googlelogo_color_92x30dp.png" alt="Google" className="h-4" />
                </div>
                <h3 className="text-xl font-bold tracking-tight">Google Pay ile Öde</h3>
                <p className="text-gray-500 text-sm px-4">Google hesabına kayıtlı kartlarınla tek tıkla güvenli ödeme yap.</p>
                <div className="flex items-center justify-center gap-2 text-[#FDFF9D] font-bold text-[10px] uppercase tracking-widest pt-2">
                  <ShieldCheck size={16} />
                  <span>Güvenli Ödeme</span>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="bg-white/5 p-6 rounded-[2.5rem] border border-white/5 space-y-2">
            <label className="text-[10px] font-bold text-gray-500 uppercase tracking-[0.2em] px-1">YATIRILACAK TUTAR</label>
            <div className="relative">
              <input 
                type="number" 
                placeholder="0,00"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                className="w-full bg-white/5 border-none rounded-2xl py-6 px-6 text-white placeholder:text-white/10 outline-none focus:ring-2 focus:ring-[#FDFF9D]/40 text-4xl font-black text-center transition-all"
              />
              <span className="absolute right-6 top-1/2 -translate-y-1/2 font-black text-2xl text-[#FDFF9D]">₺</span>
            </div>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-red-500/10 text-red-500 rounded-2xl text-sm font-bold flex items-center gap-3 border border-red-500/20"
            >
              <AlertCircle size={18} />
              {error}
            </motion.div>
          )}

          <button 
            type="submit"
            disabled={loading || !amount || (paymentMethod === 'card' && (!cardNumber || !expiryDate || !cvv))}
            className={`w-full py-5 rounded-2xl font-bold text-lg shadow-2xl transition-all active:scale-95 disabled:opacity-50 disabled:grayscale flex items-center justify-center gap-3 mt-4 ${paymentMethod === 'google-pay' ? 'hidden' : 'bg-[#FDFF9D] text-black shadow-[#FDFF9D]/30'}`}
          >
            {loading ? (
              <div className="w-6 h-6 border-3 border-black border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>
                <CreditCard size={20} />
                <span>Para Yatır</span>
              </>
            )}
          </button>

          {paymentMethod === 'google-pay' && amount && parseFloat(amount) > 0 && (
            <div className="mt-4 flex justify-center">
              <GooglePayButton
                environment="TEST"
                paymentRequest={{
                  apiVersion: 2,
                  apiVersionMinor: 0,
                  allowedPaymentMethods: [
                    {
                      type: 'CARD',
                      parameters: {
                        allowedAuthMethods: ['PAN_ONLY', 'CRYPTOGRAM_3DS'],
                        allowedCardNetworks: ['AMEX', 'DISCOVER', 'INTERAC', 'JCB', 'MASTERCARD', 'VISA'],
                      },
                      tokenizationSpecification: {
                        type: 'PAYMENT_GATEWAY',
                        parameters: {
                          gateway: 'example',
                          gatewayMerchantId: 'exampleGatewayMerchantId',
                        },
                      },
                    },
                  ],
                  merchantInfo: {
                    merchantId: '12345678901234567890',
                    merchantName: 'Papara Clone',
                  },
                  transactionInfo: {
                    totalPriceStatus: 'FINAL',
                    totalPriceLabel: 'Total',
                    totalPrice: amount,
                    currencyCode: 'GBP',
                    countryCode: 'GB',
                  },
                }}
                onLoadPaymentData={paymentRequest => {
                  console.log('load payment data', paymentRequest);
                  handleFinalConfirm('google-pay', paymentRequest);
                }}
                style={{ width: '100%', height: 56 }}
                buttonColor="white"
                buttonType="pay"
                buttonSizeMode="fill"
              />
            </div>
          )}
        </form>

        <div className="mt-10 p-6 bg-white/5 rounded-[2.5rem] border border-white/5 flex items-start gap-4">
          <div className="w-10 h-10 rounded-full bg-[#FDFF9D]/10 flex items-center justify-center shrink-0">
            <ShieldCheck size={20} className="text-[#FDFF9D]" />
          </div>
          <p className="text-[11px] text-gray-500 leading-relaxed font-medium">
            Ödemeleriniz <span className="text-white font-bold">PCI-DSS</span> uyumlu altyapımız ile korunmaktadır. Kart bilgileriniz asla sunucularımızda saklanmaz.
          </p>
        </div>
      </main>

      {/* 3D Secure Simulation */}
      <AnimatePresence>
        {show3DSecure && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/80 backdrop-blur-md"
            />
            <motion.div 
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="relative bg-white text-black rounded-[2.5rem] p-8 w-full max-w-sm overflow-hidden"
            >
              <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-blue-600 to-blue-400" />
              
              <div className="flex justify-between items-center mb-8">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-blue-600">verified_user</span>
                  <span className="font-black text-sm tracking-tighter">3D SECURE</span>
                </div>
                <img src="https://upload.wikimedia.org/wikipedia/commons/thumb/5/5e/Visa_Inc._logo.svg/2560px-Visa_Inc._logo.svg.png" alt="Visa" className="h-4" />
              </div>

              <div className="text-center space-y-4 mb-8">
                <h3 className="text-xl font-bold">Ödeme Doğrulama</h3>
                <p className="text-gray-500 text-xs leading-relaxed">
                  İşleminizi onaylamak için telefonunuza gelen 6 haneli doğrulama kodunu girin.
                </p>
                <div className="flex justify-center gap-2 pt-4">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <div key={i} className="w-10 h-12 bg-gray-100 rounded-xl border-2 border-gray-200 flex items-center justify-center">
                      <div className="w-2 h-2 bg-gray-300 rounded-full" />
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <button 
                  onClick={() => handleFinalConfirm('card')}
                  disabled={loading}
                  className="w-full bg-blue-600 text-white py-4 rounded-2xl font-bold text-sm active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                  ) : (
                    'Doğrula ve Öde'
                  )}
                </button>
                <button 
                  onClick={() => setShow3DSecure(false)}
                  className="w-full bg-gray-100 text-gray-500 py-4 rounded-2xl font-bold text-sm active:scale-95 transition-all"
                >
                  İptal Et
                </button>
              </div>

              <p className="text-[9px] text-gray-400 text-center mt-6">
                Bu sayfa bankanız tarafından güvenli ödeme onayı için sağlanmıştır.
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
