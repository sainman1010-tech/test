import { Link } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';

export default function DepositMoney() {
  const { userData } = useAuth();
  const [canReceive, setCanReceive] = useState(true);

  useEffect(() => {
    const fetchPermission = async () => {
      const feesLimitsRef = doc(db, 'system_settings', 'fees_limits');
      const feesLimitsDoc = await getDoc(feesLimitsRef);
      if (feesLimitsDoc.exists()) {
        const data = feesLimitsDoc.data();
        const userLimits = userData?.isVerified ? (data.verified || {}) : (data.unverified || {});
        setCanReceive(userLimits.canReceiveMoney !== false);
      }
    };
    fetchPermission();
  }, [userData]);

  return (
    <div className="bg-background text-on-surface min-h-screen pb-32">
      <header className="bg-[#0E0E0E] text-[#FDFF9D] font-['Inter'] text-sm font-medium tracking-tight w-full top-0 sticky z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <Link to="/" className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </Link>
          </div>
          <div className="text-[#FDFF9D] font-bold text-xl tracking-tighter">PAPARA</div>
          <Link to="/notifications" className="hover:bg-[#1F1F1F] transition-colors p-2 rounded-full active:scale-95 active:duration-150">
            <span className="material-symbols-outlined text-[#FDFF9D]">notifications</span>
          </Link>
        </div>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto">
        <div className="mb-10">
          <h1 className="text-3xl font-bold tracking-tight mb-2">Para Yatır</h1>
          <p className="text-on-surface-variant text-sm">Bakiyeni artırmak için sana en uygun yöntemi seç.</p>
        </div>

        {!canReceive && (
          <div className="mb-8 p-6 bg-error/10 text-error rounded-2xl border border-error/20">
            <div className="flex items-center gap-3 mb-2">
              <span className="material-symbols-outlined">warning</span>
              <h3 className="font-bold">Para Yatırma Kısıtlı</h3>
            </div>
            <p className="text-sm opacity-80">Hesabınız para alımına kapalıdır. Lütfen hesabınızı doğrulayın.</p>
          </div>
        )}

        <div className={`grid grid-cols-1 md:grid-cols-2 gap-4 ${!canReceive ? 'opacity-50 pointer-events-none grayscale' : ''}`}>
          <Link to="/card-deposit" className="group relative flex flex-col items-start p-6 rounded-lg bg-surface-container-low hover:bg-surface-container-high transition-all text-left active:scale-[0.98]">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
              <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>credit_card</span>
            </div>
            <h3 className="text-lg font-bold mb-1">Kart ile Yatır</h3>
            <p className="text-sm text-on-surface-variant">Banka veya kredi kartınla anında yatır.</p>
            <div className="mt-4 flex items-center text-primary text-xs font-bold uppercase tracking-widest">
              HEMEN YATIR <span className="material-symbols-outlined ml-1 text-sm">arrow_forward</span>
            </div>
          </Link>

          <Link to="/bank-transfer-details" className="group relative flex flex-col items-start p-6 rounded-lg bg-surface-container-low hover:bg-surface-container-high transition-all text-left active:scale-[0.98]">
            <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
              <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>account_balance</span>
            </div>
            <h3 className="text-lg font-bold mb-1">Havale/Fast Yatırım</h3>
            <p className="text-sm text-on-surface-variant">Banka hesabından havale veya EFT ile yatır.</p>
            <div className="mt-4 flex items-center text-primary text-xs font-bold uppercase tracking-widest">
              İŞLEM BAŞLAT <span className="material-symbols-outlined ml-1 text-sm">arrow_forward</span>
            </div>
          </Link>

          <div className="md:col-span-2 mt-4">
            <h2 className="text-sm font-bold uppercase tracking-[0.2em] text-on-surface-variant mb-4 px-1">Satış Noktaları</h2>
            <div className="grid grid-cols-1 gap-3">
              <button className="flex items-center p-5 rounded-lg bg-surface-container-low hover:bg-surface-container-high transition-all active:scale-[0.99] group">
                <div className="w-12 h-12 rounded-md bg-surface-container-highest overflow-hidden p-2">
                  <img className="w-full h-full object-contain" alt="CarrefourSA" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAXa9vzZ_jNWMg3RwV8LGzwUu7827wOKHF2LWvj6OTf-a9SSU2rWwAI0QuxMThuzHeKeSlglxFXReMg7oRz6kmJ04j77QBMSVTU7GaoYC4vXz9En3yOLi-oT9Ov7_yf-wlc84toA_WyPaCkv_1LYPO5AVxuh6MKMuaBtSw5HSYK2sindKfcRxeC8x_onyA8K4mRMHcI16lqYcfWdAQmkpkMFnzswaKa4MK426-RxJQSkddYZ3ehop3psunF-OiH4Ci9HVYdGrGoMoeS"/>
                </div>
                <div className="ml-4 flex-1 text-left">
                  <h4 className="font-bold">CarrefourSA</h4>
                  <p className="text-xs text-on-surface-variant">Kasa üzerinden kolayca yatır.</p>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary">chevron_right</span>
              </button>

              <button className="flex items-center p-5 rounded-lg bg-surface-container-low hover:bg-surface-container-high transition-all active:scale-[0.99] group">
                <div className="w-12 h-12 rounded-md bg-surface-container-highest overflow-hidden p-2">
                  <img className="w-full h-full object-contain" alt="Teknosa" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBzmwhi_QmqpUxgh1QUF6Jcn6WZyblOpHXOIelI-1fKnX51ukVUFPJ5G71SfHIaDhfwVVeLhqdkg2dS9vAHQnWwl0AtjTdrxpFkprfDOovt9rt13DIqTMogvZ-VwUmqviUqDEBnzQbxqXuBGieSVVomKVZVKHbUC2mRCnlSKk6BUgKwgSOcSzSCsGdHrdO8E7SSMS5sT5ROAw2_b9HXld1vYXyqp1PJ7vewoYEMvqdLJiCJjjAtWJCtNVzKRTpy-_IsqwbM4TnHJzbe"/>
                </div>
                <div className="ml-4 flex-1 text-left">
                  <h4 className="font-bold">Teknosa</h4>
                  <p className="text-xs text-on-surface-variant">Tüm Teknosa mağazalarından.</p>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary">chevron_right</span>
              </button>

              <button className="flex items-center p-5 rounded-lg bg-surface-container-low hover:bg-surface-container-high transition-all active:scale-[0.99] group">
                <div className="w-12 h-12 rounded-md bg-surface-container-highest overflow-hidden p-2">
                  <span className="material-symbols-outlined text-on-surface-variant text-3xl">storefront</span>
                </div>
                <div className="ml-4 flex-1 text-left">
                  <h4 className="font-bold">Diğer Noktalar</h4>
                  <p className="text-xs text-on-surface-variant">Şok, PTT ve diğer anlaşmalı noktalar.</p>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary">chevron_right</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mt-12 p-8 rounded-lg relative overflow-hidden bg-surface-container-high">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
          <div className="relative z-10">
            <span className="material-symbols-outlined text-primary mb-3">verified_user</span>
            <h3 className="text-xl font-bold mb-2">Güvendesiniz</h3>
            <p className="text-sm text-on-surface-variant leading-relaxed">Tüm para yatırma işlemleriniz 7/24 denetlenmekte ve saniyeler içinde hesabınıza yansıtılmaktadır. İşlem ücretleri noktaya göre değişiklik gösterebilir.</p>
          </div>
        </div>
      </main>
    </div>
  );
}
