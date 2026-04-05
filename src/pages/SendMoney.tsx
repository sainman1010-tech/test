import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { collection, query, where, getDocs, doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';

export default function SendMoney() {
  const navigate = useNavigate();
  const { user: currentUser, userData } = useAuth();
  const [accountNumber, setAccountNumber] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!userData) return;

    const isVerified = userData.isVerified === true || userData.isVerified === 'true';

    // Check if user can send money
    if (!isVerified) {
      setError('İşlem yapabilmek için hesabınızı doğrulamanız gerekmektedir.');
      return;
    }

    const feesLimitsRef = doc(db, 'system_settings', 'fees_limits');
    const feesLimitsDoc = await getDoc(feesLimitsRef);
    const feesLimitsData = feesLimitsDoc.exists() ? feesLimitsDoc.data() : {};
    const userLimits = isVerified ? (feesLimitsData.verified || {}) : (feesLimitsData.unverified || {});

    // If verified, default canSendMoney to true if not explicitly false
    // If unverified, default canSendMoney to false if not explicitly true
    const canSend = isVerified 
      ? (userLimits.canSendMoney !== false) 
      : (userLimits.canSendMoney === true);

    if (!canSend) {
      setError(userData?.isVerified === true || userData?.isVerified === 'true'
        ? 'Hesabınız para gönderimine geçici olarak kapatılmıştır. Lütfen destek ile iletişime geçin.'
        : 'Hesabınız para gönderimine kapalıdır. Lütfen hesabınızı doğrulayın.');
      return;
    }

    if (accountNumber.length !== 10) {
      setError('Lütfen 10 haneli Papara numarasını girin.');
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
        const recipientData = recipientDoc.data();
        
        if (recipientDoc.id === currentUser?.uid) {
          setError('Kendi hesabınıza para gönderemezsiniz.');
          setLoading(false);
          return;
        }

        navigate('/amount-entry', { 
          state: { 
            type: 'send',
            recipient: {
              uid: recipientDoc.id,
              displayName: recipientData.displayName,
              photoURL: recipientData.photoURL,
              accountNumber: recipientData.accountNumber
            }
          } 
        });
      }
    } catch (err) {
      console.error('Search error:', err);
      setError('Bir hata oluştu, lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen pb-32">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <Link to="/" className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </Link>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">Para Gönder</h1>
          </div>
          <Link to="/notifications" className="hover:bg-[#1F1F1F] transition-colors p-2 rounded-full active:scale-95 duration-150">
            <span className="material-symbols-outlined">notifications</span>
          </Link>
        </div>
      </header>

      <main className="px-6 py-4 max-w-2xl mx-auto">
        <div className="mb-8">
          <div className="bg-surface-container-high p-6 rounded-2xl flex flex-col justify-between aspect-[21/9] hover:bg-surface-bright transition-all cursor-pointer group active:scale-95 relative overflow-hidden border border-white/5">
            <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 blur-3xl rounded-full -mr-16 -mt-16"></div>
            <div className="flex justify-between items-start relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                <span className="material-symbols-outlined text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>qr_code_scanner</span>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-colors">chevron_right</span>
            </div>
            <div className="relative z-10">
              <h3 className="font-bold text-xl leading-tight">Papara No ile gönder</h3>
              <p className="text-on-surface-variant text-xs mt-1 font-medium uppercase tracking-[0.2em]">ANINDA ÜCRETSİZ TRANSFER</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSearch} className="relative mb-8">
          <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-on-surface-variant">
            <span className="material-symbols-outlined">search</span>
          </div>
          <input 
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, '').slice(0, 10))}
            className="w-full bg-surface-container-high border-none rounded-xl py-4 pl-12 pr-12 focus:ring-1 focus:ring-primary/40 placeholder:text-on-surface-variant text-sm font-medium outline-none" 
            placeholder="Papara No gir..." 
            type="text"
          />
          {accountNumber.length === 10 && (
            <button 
              type="submit"
              className="absolute right-4 top-1/2 -translate-y-1/2 text-primary font-bold text-xs"
            >
              {loading ? '...' : 'BUL'}
            </button>
          )}
        </form>

        {error && (
          <div className="mb-6 p-4 bg-error/10 text-error rounded-lg text-xs font-bold">
            {error}
          </div>
        )}

        <section>
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold">Rehberim</h2>
            <button className="text-primary text-sm font-bold uppercase tracking-widest">TÜMÜ</button>
          </div>
          <div className="space-y-3">
            <div 
              onClick={() => {
                const isVerified = userData?.isVerified === true || userData?.isVerified === 'true';
                if (isVerified) {
                  navigate('/amount-entry', { state: { type: 'send' } });
                } else {
                  setError('İşlem yapabilmek için hesabınızı doğrulamanız gerekmektedir.');
                }
              }}
              className="flex items-center justify-between p-4 bg-surface-container-low rounded-lg hover:bg-surface-container-high transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full bg-surface-container-highest flex items-center justify-center font-bold text-primary">
                  ED
                </div>
                <div>
                  <p className="font-bold">Ece Demir</p>
                  <p className="text-on-surface-variant text-xs font-medium">@ecedemir</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-colors">chevron_right</span>
            </div>

            <div 
              onClick={() => {
                const isVerified = userData?.isVerified === true || userData?.isVerified === 'true';
                if (isVerified) {
                  navigate('/amount-entry', { state: { type: 'send' } });
                } else {
                  setError('İşlem yapabilmek için hesabınızı doğrulamanız gerekmektedir.');
                }
              }}
              className="flex items-center justify-between p-4 bg-surface-container-low rounded-lg hover:bg-surface-container-high transition-colors cursor-pointer group"
            >
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-full overflow-hidden">
                  <img alt="Contact Avatar" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAg4Jtw30k7qrKt76Wed-DUhWtMYDNhTb9ZEMSw42KsqQiibcTmDq6mPA_iGaiRT9TvrbTrPCGXj0Xml_f4w5Bh6fl12R36KL_VndDv0xgPVRG8EL62gh7neD30cOTwiW4Qb7YyZ7NhBh9CCvGMysy5h3DSIU4q2c2dYVpHaFyrGUJf9lpBoWvVYV-UlWsp3oSd2JwBb8HW2j50IH-0idym2CGdvr-bAgpfic4dBKWjfLus8XtrZ08N9h4zIISW2oWQalaFaA0IK3vU"/>
                </div>
                <div>
                  <p className="font-bold">Mert Yılmaz</p>
                  <p className="text-on-surface-variant text-xs font-medium">0 (532) *** ** 42</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-colors">chevron_right</span>
            </div>
          </div>
        </section>

        <div className="mt-8 p-6 rounded-lg bg-gradient-to-br from-primary/20 to-transparent border border-primary/10">
          <div className="flex gap-4">
            <span className="material-symbols-outlined text-primary">info</span>
            <div>
              <p className="text-sm font-bold text-primary mb-1 uppercase tracking-wider">Biliyor muydun?</p>
              <p className="text-on-surface-variant text-sm leading-relaxed">Papara kullanıcıları arasında yapılan transferler 7/24 ücretsiz ve anında gerçekleşir.</p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
