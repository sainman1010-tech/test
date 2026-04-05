import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';

export default function WithdrawMoney() {
  const { userData } = useAuth();
  const [canWithdraw, setCanWithdraw] = useState(true);

  useEffect(() => {
    const fetchLimits = async () => {
      if (!userData) return;

      const isVerified = userData.isVerified === true || userData.isVerified === 'true';
      
      if (!isVerified) {
        setCanWithdraw(false);
        return;
      }

      const feesLimitsRef = doc(db, 'system_settings', 'fees_limits');
      const feesLimitsDoc = await getDoc(feesLimitsRef);
      if (feesLimitsDoc.exists()) {
        const data = feesLimitsDoc.data();
        const userLimits = isVerified ? (data.verified || {}) : (data.unverified || {});
        
        const isAllowed = isVerified 
          ? (userLimits.canWithdrawMoney !== false) 
          : (userLimits.canWithdrawMoney === true);
        
        setCanWithdraw(isAllowed);
      } else {
        // If doc doesn't exist, allow verified users by default
        setCanWithdraw(isVerified);
      }
    };
    fetchLimits();
  }, [userData]);

  return (
    <div className="bg-surface text-on-surface antialiased min-h-screen flex flex-col">
      <header className="bg-[#0E0E0E] w-full top-0 sticky z-50 flex justify-between items-center px-6 py-4">
        <div className="flex items-center gap-3">
          <Link to="/" className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
            <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
          </Link>
          <span className="text-[#FDFF9D] font-bold text-xl tracking-tighter">Papara</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/notifications" className="text-[#FDFF9D] hover:bg-[#1F1F1F] transition-colors p-2 rounded-full active:scale-95 duration-150">
            <span className="material-symbols-outlined">notifications</span>
          </Link>
        </div>
      </header>

      <main className="flex-grow px-6 pt-6 pb-32 max-w-2xl mx-auto w-full">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Para Çek</h1>
          <p className="text-on-surface-variant text-sm">Bakiyeni banka hesabına (IBAN) hızlı ve güvenli bir şekilde çekebilirsin.</p>
        </div>

        {!canWithdraw && (
          <div className="mb-8 p-6 bg-error/10 text-error rounded-2xl border border-error/20">
            <div className="flex items-center gap-3 mb-2">
              <span className="material-symbols-outlined">warning</span>
              <h3 className="font-bold">Para Çekme Kısıtlı</h3>
            </div>
            <p className="text-sm opacity-80">
              {userData?.isVerified === true || userData?.isVerified === 'true'
                ? "Hesabınız para çekimine geçici olarak kapatılmıştır. Lütfen destek ile iletişime geçin."
                : "Hesabınız para çekimine kapalıdır. Lütfen hesabınızı doğrulayın."}
            </p>
          </div>
        )}

        <div className={`space-y-6 ${!canWithdraw ? 'opacity-50 pointer-events-none grayscale' : ''}`}>
          <section>
            <Link to="/iban-withdrawal" className="group relative overflow-hidden bg-surface-container-high rounded-lg p-6 flex flex-col justify-between h-48 active:scale-[0.98] transition-all cursor-pointer block">
              <div className="absolute top-0 right-0 w-32 h-32 bg-[#FDFF9D]/10 blur-[60px] rounded-full -mr-16 -mt-16"></div>
              <div className="flex justify-between items-start z-10">
                <div>
                  <h2 className="text-xl font-bold mb-1">IBAN'a Çek</h2>
                  <p className="text-xs font-medium text-on-surface-variant tracking-wider uppercase">BANKA HESABINA TRANSFER</p>
                </div>
                <div className="bg-[#FDFF9D] p-3 rounded-2xl text-[#616300]">
                  <span className="material-symbols-outlined text-3xl">account_balance</span>
                </div>
              </div>
              <div className="flex items-end justify-between z-10">
                <span className="text-sm font-medium opacity-60">7/24 Hızlı ve Güvenli</span>
                <div className="flex items-center gap-1 text-[#FDFF9D] font-bold">
                  <span>Şimdi Başla</span>
                  <span className="material-symbols-outlined">arrow_forward</span>
                </div>
              </div>
            </Link>
          </section>

          <section className="mt-8 bg-surface-container-highest/30 p-6 rounded-lg border border-outline-variant/10">
            <div className="flex gap-4 items-start">
              <span className="material-symbols-outlined text-primary text-2xl">info</span>
              <div>
                <h4 className="font-bold text-sm mb-1">Biliyor muydun?</h4>
                <p className="text-xs text-on-surface-variant leading-relaxed">Papara Card ile tüm ATM'lerden nakit çekebilirsin. IBAN'a çekim yapmak için banka hesabının kendi adına olması gerektiğini unutma.</p>
              </div>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}
