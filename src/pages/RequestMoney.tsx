import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, addDoc, serverTimestamp, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';

export default function RequestMoney() {
  const navigate = useNavigate();
  const { user: currentUser, userData } = useAuth();
  const [accountNumber, setAccountNumber] = useState('');
  const [amount, setAmount] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [canRequest, setCanRequest] = useState(true);

  useEffect(() => {
    const checkVerification = async () => {
      if (!userData) return;
      const isVerified = userData.isVerified === true || userData.isVerified === 'true';
      if (!isVerified) {
        setCanRequest(false);
      }
    };
    checkVerification();
  }, [userData]);

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser || !userData) return;

    const isVerified = userData.isVerified === true || userData.isVerified === 'true';
    if (!isVerified) {
      setError('İşlem yapabilmek için hesabınızı doğrulamanız gerekmektedir.');
      return;
    }
    
    if (accountNumber.length !== 10) {
      setError('Lütfen 10 haneli Papara numarasını girin.');
      return;
    }

    const numAmount = parseFloat(amount.replace(',', '.'));
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Lütfen geçerli bir tutar girin.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const q = query(
        collection(db, 'users'),
        where('accountNumber', '==', accountNumber)
      );
      const querySnapshot = await getDocs(q);

      if (querySnapshot.empty) {
        setError('Bu numaraya ait bir kullanıcı bulunamadı.');
      } else {
        const recipientDoc = querySnapshot.docs[0];
        
        if (recipientDoc.id === currentUser.uid) {
          setError('Kendi hesabınızdan para isteyemezsiniz.');
          setLoading(false);
          return;
        }

        // Create a notification for the recipient as a request
        await addDoc(collection(db, 'notifications'), {
          userId: recipientDoc.id,
          title: 'Para İsteği',
          message: `${currentUser.displayName || 'Bir kullanıcı'} sizden ${numAmount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺ istedi.`,
          type: 'request',
          amount: numAmount,
          requesterUid: currentUser.uid,
          requesterName: currentUser.displayName || 'Papara Kullanıcısı',
          description: description || '',
          read: false,
          createdAt: serverTimestamp()
        });

        setSuccess(true);
        setTimeout(() => navigate('/'), 2000);
      }
    } catch (err) {
      console.error('Request error:', err);
      setError('Bir hata oluştu, lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-surface text-on-surface min-h-screen flex flex-col items-center justify-center px-6 text-center">
        <div className="w-24 h-24 bg-primary/20 rounded-full flex items-center justify-center text-primary mb-6 animate-bounce">
          <span className="material-symbols-outlined text-5xl">check_circle</span>
        </div>
        <h1 className="text-2xl font-bold mb-2">İstek Gönderildi!</h1>
        <p className="text-on-surface-variant">Para isteğin başarıyla iletildi.</p>
      </div>
    );
  }

  return (
    <div className="bg-surface text-on-surface min-h-screen pb-32">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <Link to="/" className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </Link>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">Para İste</h1>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-md mx-auto">
        {!canRequest && (
          <div className="mb-8 p-6 bg-error/10 text-error rounded-2xl border border-error/20">
            <div className="flex items-center gap-3 mb-2">
              <span className="material-symbols-outlined">warning</span>
              <h3 className="font-bold">Para İsteme Kısıtlı</h3>
            </div>
            <p className="text-sm opacity-80">Hesabınız para istemeye kapalıdır. Lütfen hesabınızı doğrulayın.</p>
          </div>
        )}

        <form onSubmit={handleRequest} className={`space-y-6 ${!canRequest ? 'opacity-50 pointer-events-none grayscale' : ''}`}>
          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant ml-1">Papara Numarası</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-on-surface-variant">
                <span className="material-symbols-outlined">person_search</span>
              </div>
              <input 
                value={accountNumber}
                onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
                className="w-full bg-surface-container-high border-none rounded-xl py-4 pl-12 pr-4 focus:ring-1 focus:ring-primary/40 placeholder:text-on-surface-variant text-sm font-medium outline-none" 
                placeholder="10 haneli Papara No" 
                type="text"
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant ml-1">Tutar</label>
            <div className="relative">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-on-surface-variant">
                <span className="material-symbols-outlined">payments</span>
              </div>
              <input 
                value={amount}
                onChange={(e) => setAmount(e.target.value.replace(/[^0-9,.]/g, ''))}
                className="w-full bg-surface-container-high border-none rounded-xl py-4 pl-12 pr-12 focus:ring-1 focus:ring-primary/40 placeholder:text-on-surface-variant text-sm font-medium outline-none" 
                placeholder="0,00" 
                type="text"
                inputMode="decimal"
              />
              <div className="absolute right-4 top-1/2 -translate-y-1/2 font-bold text-on-surface-variant">₺</div>
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant ml-1">Açıklama (Opsiyonel)</label>
            <textarea 
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full bg-surface-container-high border-none rounded-xl py-4 px-4 focus:ring-1 focus:ring-primary/40 placeholder:text-on-surface-variant text-sm font-medium outline-none resize-none h-24" 
              placeholder="İstek nedenini yazabilirsin..."
            />
          </div>

          {error && (
            <div className="p-4 bg-error/10 text-error rounded-lg text-xs font-bold">
              {error}
            </div>
          )}

          <button 
            type="submit"
            disabled={loading || accountNumber.length !== 10 || !amount}
            className="w-full bg-primary text-on-primary py-4 rounded-2xl font-bold text-base shadow-lg shadow-primary/20 active:scale-95 transition-transform disabled:opacity-50 disabled:grayscale"
          >
            {loading ? 'İstek Gönderiliyor...' : 'İsteği Gönder'}
          </button>
        </form>

        <div className="mt-12 p-6 rounded-2xl bg-surface-container-low border border-outline-variant/20">
          <h3 className="font-bold mb-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary">help</span>
            Nasıl Çalışır?
          </h3>
          <p className="text-sm text-on-surface-variant leading-relaxed">
            Para istediğin kişiye bir bildirim gönderilir. Karşı taraf isteği kabul ederse tutar anında hesabına geçer.
          </p>
        </div>
      </main>
    </div>
  );
}
