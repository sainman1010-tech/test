import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { doc, getDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';

export default function LimitsAndPermissions() {
  const navigate = useNavigate();
  const { userData } = useAuth();
  const [loading, setLoading] = useState(true);
  const [limits, setLimits] = useState<any[]>([]);
  const [permissions, setPermissions] = useState({
    contactAccess: true,
    locationAccess: true,
    cameraAccess: true,
    microphoneAccess: false,
    notificationAccess: true
  });

  useEffect(() => {
    const docRef = doc(db, 'system_settings', 'fees_limits');
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      try {
        const today = new Date().toISOString().split('T')[0];
        const thisMonth = today.substring(0, 7);
        const lastReset = userData?.lastLimitResetDate || '';

        const isToday = lastReset === today;
        const isThisMonth = lastReset.substring(0, 7) === thisMonth;

        if (docSnap.exists()) {
          const data = docSnap.data();
          const userLimits = userData?.isVerified ? (data.verified || {}) : (data.unverified || {});

          const dailySendLimit = parseFloat(userLimits.dailySendLimit || '50000');
          const monthlySendLimit = parseFloat(userLimits.monthlySendLimit || '250000');
          const dailyDepositLimit = parseFloat(userLimits.dailyDepositLimit || '10000');
          const monthlyDepositLimit = parseFloat(userLimits.monthlyDepositLimit || '50000');
          const dailyWithdrawLimit = parseFloat(userLimits.dailyWithdrawLimit || '5000');
          const monthlyWithdrawLimit = parseFloat(userLimits.monthlyWithdrawLimit || '20000');

          const dailySendUsed = isToday ? (userData?.dailySendUsed || 0) : 0;
          const monthlySendUsed = isThisMonth ? (userData?.monthlySendUsed || 0) : 0;
          const dailyDepositUsed = isToday ? (userData?.dailyDepositUsed || 0) : 0;
          const monthlyDepositUsed = isThisMonth ? (userData?.monthlyDepositUsed || 0) : 0;
          const dailyWithdrawUsed = isToday ? (userData?.dailyWithdrawUsed || 0) : 0;
          const monthlyWithdrawUsed = isThisMonth ? (userData?.monthlyWithdrawUsed || 0) : 0;

          setLimits([
            { 
              title: 'Para Gönderme', 
              daily: `${dailySendLimit.toLocaleString('tr-TR')},00 ₺`, 
              monthly: `${monthlySendLimit.toLocaleString('tr-TR')},00 ₺`, 
              icon: 'send',
              percent: Math.min(100, (dailySendUsed / dailySendLimit) * 100)
            },
            { 
              title: 'Para Yatırma', 
              daily: `${dailyDepositLimit.toLocaleString('tr-TR')},00 ₺`, 
              monthly: `${monthlyDepositLimit.toLocaleString('tr-TR')},00 ₺`, 
              icon: 'add_circle',
              percent: Math.min(100, (dailyDepositUsed / dailyDepositLimit) * 100)
            },
            { 
              title: 'ATM Para Çekme', 
              daily: `${dailyWithdrawLimit.toLocaleString('tr-TR')},00 ₺`, 
              monthly: `${monthlyWithdrawLimit.toLocaleString('tr-TR')},00 ₺`, 
              icon: 'atm',
              percent: Math.min(100, (dailyWithdrawUsed / dailyWithdrawLimit) * 100)
            },
          ]);
        } else {
          setLimits([
            { title: 'Para Gönderme', daily: '50.000,00 ₺', monthly: '250.000,00 ₺', icon: 'send', percent: 0 },
            { title: 'Para Yatırma', daily: '10.000,00 ₺', monthly: '50.000,00 ₺', icon: 'add_circle', percent: 0 },
            { title: 'ATM Para Çekme', daily: '5.000,00 ₺', monthly: '20.000,00 ₺', icon: 'atm', percent: 0 },
          ]);
        }
      } catch (error) {
        console.error("Error fetching limits:", error);
      } finally {
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, [userData]);

  const togglePermission = (key: keyof typeof permissions) => {
    setPermissions(prev => ({ ...prev, [key]: !prev[key] }));
  };

  if (loading) {
    return (
      <div className="bg-background min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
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
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">Limitler ve Yetkiler</h1>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto w-full space-y-12">
        <section>
          <h2 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-4 px-2">İşlem Limitleri</h2>
          <div className="space-y-3">
            {limits.map((limit, i) => (
              <div key={i} className="bg-surface-container-low p-5 rounded-2xl border border-outline-variant/10">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined">{limit.icon}</span>
                  </div>
                  <h3 className="font-bold text-sm">{limit.title}</h3>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-[10px] text-on-surface-variant uppercase font-bold tracking-widest mb-1">Günlük Limit</p>
                    <p className="font-bold text-sm">{limit.daily}</p>
                  </div>
                  <div>
                    <p className="text-[10px] text-on-surface-variant uppercase font-bold tracking-widest mb-1">Aylık Limit</p>
                    <p className="font-bold text-sm">{limit.monthly}</p>
                  </div>
                </div>
                <div className="mt-4 h-1.5 bg-surface-container-highest rounded-full overflow-hidden">
                  <div className="h-full bg-primary rounded-full transition-all duration-500" style={{ width: `${limit.percent}%` }}></div>
                </div>
                <p className="text-[10px] text-on-surface-variant mt-2 font-medium">Limitin %{Math.round(limit.percent)}'u kullanıldı</p>
              </div>
            ))}
          </div>
        </section>

        <section>
          <h2 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-4 px-2">Uygulama Yetkileri</h2>
          <div className="bg-surface-container-low rounded-2xl overflow-hidden border border-outline-variant/10">
            <div className="p-5 border-b border-outline-variant/10 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-on-surface-variant">contacts</span>
                <div>
                  <p className="font-bold text-sm">Rehber Erişimi</p>
                  <p className="text-xs text-on-surface-variant">Arkadaşlarını kolayca bul</p>
                </div>
              </div>
              <div 
                onClick={() => togglePermission('contactAccess')}
                className={`w-12 h-6 rounded-full relative transition-all cursor-pointer ${permissions.contactAccess ? 'bg-primary' : 'bg-surface-container-highest'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${permissions.contactAccess ? 'right-1' : 'left-1'}`}></div>
              </div>
            </div>

            <div className="p-5 border-b border-outline-variant/10 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-on-surface-variant">location_on</span>
                <div>
                  <p className="font-bold text-sm">Konum Erişimi</p>
                  <p className="text-xs text-on-surface-variant">ATM ve şubeleri bul</p>
                </div>
              </div>
              <div 
                onClick={() => togglePermission('locationAccess')}
                className={`w-12 h-6 rounded-full relative transition-all cursor-pointer ${permissions.locationAccess ? 'bg-primary' : 'bg-surface-container-highest'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${permissions.locationAccess ? 'right-1' : 'left-1'}`}></div>
              </div>
            </div>

            <div className="p-5 border-b border-outline-variant/10 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-on-surface-variant">photo_camera</span>
                <div>
                  <p className="font-bold text-sm">Kamera Erişimi</p>
                  <p className="text-xs text-on-surface-variant">QR kod ve kimlik tarama</p>
                </div>
              </div>
              <div 
                onClick={() => togglePermission('cameraAccess')}
                className={`w-12 h-6 rounded-full relative transition-all cursor-pointer ${permissions.cameraAccess ? 'bg-primary' : 'bg-surface-container-highest'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${permissions.cameraAccess ? 'right-1' : 'left-1'}`}></div>
              </div>
            </div>

            <div className="p-5 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-on-surface-variant">notifications</span>
                <div>
                  <p className="font-bold text-sm">Bildirim İzni</p>
                  <p className="text-xs text-on-surface-variant">Anlık işlem uyarıları</p>
                </div>
              </div>
              <div 
                onClick={() => togglePermission('notificationAccess')}
                className={`w-12 h-6 rounded-full relative transition-all cursor-pointer ${permissions.notificationAccess ? 'bg-primary' : 'bg-surface-container-highest'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${permissions.notificationAccess ? 'right-1' : 'left-1'}`}></div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-surface-container-highest/30 p-8 rounded-3xl text-center border border-outline-variant/10">
          <div className="w-16 h-16 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
            <span className="material-symbols-outlined text-3xl">verified</span>
          </div>
          <h3 className="text-xl font-bold mb-2">Limitlerini Artırmak İster Misin?</h3>
          <p className="text-sm text-on-surface-variant mb-6">Hesabını doğrulayarak limitlerini 1.000.000 ₺'ye kadar artırabilirsin.</p>
          <button 
            onClick={() => navigate('/verify-account')}
            className="bg-primary text-on-primary px-8 py-3 rounded-xl font-bold text-sm active:scale-95 transition-transform"
          >
            Hesabını Doğrula
          </button>
        </section>
      </main>
    </div>
  );
}
