import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

export default function SecurityCenter() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState({
    biometric: true,
    twoFactor: false,
    smsAlerts: true,
    loginNotifications: true,
  });

  const toggle = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const loginHistory = [
    { id: '1', device: 'iPhone 15 Pro', location: 'İstanbul, TR', date: 'Bugün, 14:20', status: 'current' },
    { id: '2', device: 'MacBook Pro', location: 'İstanbul, TR', date: 'Dün, 09:15', status: 'success' },
    { id: '3', device: 'Chrome - Windows', location: 'Ankara, TR', date: '3 gün önce', status: 'success' },
  ];

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">Güvenlik Merkezi</h1>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto w-full space-y-8">
        {/* Security Score */}
        <section className="bg-surface-container-low p-8 rounded-3xl border border-outline-variant/10 text-center relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-b from-primary/5 to-transparent"></div>
          <div className="relative z-10">
            <div className="w-24 h-24 rounded-full border-4 border-primary/20 flex items-center justify-center mx-auto mb-4 relative">
              <span className="text-3xl font-black text-primary">85</span>
              <svg className="absolute inset-0 w-full h-full -rotate-90">
                <circle cx="48" cy="48" r="44" fill="none" stroke="currentColor" strokeWidth="4" className="text-primary" strokeDasharray="276" strokeDashoffset="41" />
              </svg>
            </div>
            <h3 className="text-xl font-bold mb-1">Güvenlik Skorun</h3>
            <p className="text-xs text-on-surface-variant">Hesabın oldukça güvenli görünüyor.</p>
          </div>
        </section>

        <section>
          <h2 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-4 px-2">Giriş Güvenliği</h2>
          <div className="bg-surface-container-low rounded-2xl overflow-hidden border border-outline-variant/10">
            <div className="p-5 border-b border-outline-variant/10 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-on-surface-variant">fingerprint</span>
                <div>
                  <p className="font-bold text-sm">Biyometrik Giriş</p>
                  <p className="text-xs text-on-surface-variant">FaceID veya Parmak İzi</p>
                </div>
              </div>
              <div 
                onClick={() => toggle('biometric')}
                className={`w-12 h-6 rounded-full relative transition-all cursor-pointer ${settings.biometric ? 'bg-primary' : 'bg-surface-container-highest'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.biometric ? 'right-1' : 'left-1'}`}></div>
              </div>
            </div>

            <div className="p-5 border-b border-outline-variant/10 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-on-surface-variant">vibration</span>
                <div>
                  <p className="font-bold text-sm">İki Faktörlü Doğrulama</p>
                  <p className="text-xs text-on-surface-variant">Ekstra güvenlik katmanı</p>
                </div>
              </div>
              <div 
                onClick={() => toggle('twoFactor')}
                className={`w-12 h-6 rounded-full relative transition-all cursor-pointer ${settings.twoFactor ? 'bg-primary' : 'bg-surface-container-highest'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.twoFactor ? 'right-1' : 'left-1'}`}></div>
              </div>
            </div>

            <div className="p-5 flex justify-between items-center hover:bg-surface-container-high transition-colors cursor-pointer group">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-on-surface-variant">lock</span>
                <p className="font-bold text-sm">Şifre Değiştir</p>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant group-hover:translate-x-1 transition-transform">chevron_right</span>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-4 px-2">Giriş Geçmişi</h2>
          <div className="bg-surface-container-low rounded-2xl overflow-hidden border border-outline-variant/10">
            {loginHistory.map((login, i) => (
              <div key={login.id} className={`p-5 flex justify-between items-center ${i !== loginHistory.length - 1 ? 'border-b border-outline-variant/10' : ''}`}>
                <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center ${login.status === 'current' ? 'bg-primary/10 text-primary' : 'bg-surface-container-highest text-on-surface-variant'}`}>
                    <span className="material-symbols-outlined text-xl">{login.device.includes('iPhone') ? 'smartphone' : 'laptop'}</span>
                  </div>
                  <div>
                    <p className="font-bold text-sm">{login.device}</p>
                    <p className="text-xs text-on-surface-variant">{login.location} • {login.date}</p>
                  </div>
                </div>
                {login.status === 'current' && (
                  <span className="text-[8px] font-bold uppercase tracking-widest bg-primary/20 text-primary px-2 py-1 rounded-full">Aktif</span>
                )}
              </div>
            ))}
          </div>
          <button className="w-full mt-4 py-3 text-error text-xs font-bold uppercase tracking-widest hover:bg-error/5 transition-colors rounded-xl">Tüm Oturumları Kapat</button>
        </section>

        <section>
          <h2 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-4 px-2">Bildirimler</h2>
          <div className="bg-surface-container-low rounded-2xl overflow-hidden border border-outline-variant/10">
            <div className="p-5 border-b border-outline-variant/10 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-on-surface-variant">sms</span>
                <div>
                  <p className="font-bold text-sm">SMS Uyarıları</p>
                  <p className="text-xs text-on-surface-variant">Şüpheli işlemlerde SMS al</p>
                </div>
              </div>
              <div 
                onClick={() => toggle('smsAlerts')}
                className={`w-12 h-6 rounded-full relative transition-all cursor-pointer ${settings.smsAlerts ? 'bg-primary' : 'bg-surface-container-highest'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.smsAlerts ? 'right-1' : 'left-1'}`}></div>
              </div>
            </div>

            <div className="p-5 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <span className="material-symbols-outlined text-on-surface-variant">devices</span>
                <div>
                  <p className="font-bold text-sm">Yeni Cihaz Girişi</p>
                  <p className="text-xs text-on-surface-variant">Farklı cihaz girişlerinde uyar</p>
                </div>
              </div>
              <div 
                onClick={() => toggle('loginNotifications')}
                className={`w-12 h-6 rounded-full relative transition-all cursor-pointer ${settings.loginNotifications ? 'bg-primary' : 'bg-surface-container-highest'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.loginNotifications ? 'right-1' : 'left-1'}`}></div>
              </div>
            </div>
          </div>
        </section>

        <button className="w-full bg-surface-container-highest py-4 rounded-2xl font-bold text-sm flex items-center justify-center gap-3 active:scale-95 transition-all">
          <span className="material-symbols-outlined text-error">no_accounts</span>
          <span className="text-error">Hesabımı Kapat</span>
        </button>
      </main>
    </div>
  );
}
