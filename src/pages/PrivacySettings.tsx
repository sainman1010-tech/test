import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

export default function PrivacySettings() {
  const navigate = useNavigate();
  const [settings, setSettings] = useState({
    profileVisible: true,
    showBalance: false,
    marketingEmails: true,
    dataSharing: false,
  });

  const toggle = (key: keyof typeof settings) => {
    setSettings(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const blockedUsers = [
    { id: '1', name: 'Mehmet Yılmaz', date: '12.03.2024' },
    { id: '2', name: 'Ayşe Demir', date: '05.02.2024' },
  ];

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">Gizlilik Ayarları</h1>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto w-full space-y-8">
        <section>
          <h2 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-4 px-2">Görünürlük</h2>
          <div className="bg-surface-container-low rounded-2xl overflow-hidden border border-outline-variant/10">
            <div className="p-5 border-b border-outline-variant/10 flex justify-between items-center">
              <div>
                <p className="font-bold text-sm">Profil Görünürlüğü</p>
                <p className="text-xs text-on-surface-variant">Diğer kullanıcılar seni aratabilir</p>
              </div>
              <div 
                onClick={() => toggle('profileVisible')}
                className={`w-12 h-6 rounded-full relative transition-all cursor-pointer ${settings.profileVisible ? 'bg-primary' : 'bg-surface-container-highest'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.profileVisible ? 'right-1' : 'left-1'}`}></div>
              </div>
            </div>

            <div className="p-5 flex justify-between items-center">
              <div>
                <p className="font-bold text-sm">Bakiye Gizleme</p>
                <p className="text-xs text-on-surface-variant">Ana sayfada bakiyeni gizle</p>
              </div>
              <div 
                onClick={() => toggle('showBalance')}
                className={`w-12 h-6 rounded-full relative transition-all cursor-pointer ${settings.showBalance ? 'bg-primary' : 'bg-surface-container-highest'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.showBalance ? 'right-1' : 'left-1'}`}></div>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-4 px-2">Engellenen Kullanıcılar</h2>
          <div className="bg-surface-container-low rounded-2xl overflow-hidden border border-outline-variant/10">
            {blockedUsers.length > 0 ? (
              blockedUsers.map((user, i) => (
                <div key={user.id} className={`p-5 flex justify-between items-center ${i !== blockedUsers.length - 1 ? 'border-b border-outline-variant/10' : ''}`}>
                  <div>
                    <p className="font-bold text-sm">{user.name}</p>
                    <p className="text-[10px] text-on-surface-variant uppercase font-bold tracking-widest">{user.date} tarihinde engellendi</p>
                  </div>
                  <button className="text-error text-xs font-bold uppercase tracking-widest hover:opacity-80 transition-opacity">Engeli Kaldır</button>
                </div>
              ))
            ) : (
              <div className="p-8 text-center text-on-surface-variant text-sm">Engellenen kullanıcı bulunmuyor.</div>
            )}
          </div>
        </section>

        <section>
          <h2 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-4 px-2">Veri ve Pazarlama</h2>
          <div className="bg-surface-container-low rounded-2xl overflow-hidden border border-outline-variant/10">
            <div className="p-5 border-b border-outline-variant/10 flex justify-between items-center">
              <div>
                <p className="font-bold text-sm">Pazarlama İletileri</p>
                <p className="text-xs text-on-surface-variant">Kampanya ve fırsat bildirimleri</p>
              </div>
              <div 
                onClick={() => toggle('marketingEmails')}
                className={`w-12 h-6 rounded-full relative transition-all cursor-pointer ${settings.marketingEmails ? 'bg-primary' : 'bg-surface-container-highest'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.marketingEmails ? 'right-1' : 'left-1'}`}></div>
              </div>
            </div>

            <div className="p-5 flex justify-between items-center">
              <div>
                <p className="font-bold text-sm">Veri Paylaşımı</p>
                <p className="text-xs text-on-surface-variant">Anonim kullanım verilerini paylaş</p>
              </div>
              <div 
                onClick={() => toggle('dataSharing')}
                className={`w-12 h-6 rounded-full relative transition-all cursor-pointer ${settings.dataSharing ? 'bg-primary' : 'bg-surface-container-highest'}`}
              >
                <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.dataSharing ? 'right-1' : 'left-1'}`}></div>
              </div>
            </div>
          </div>
        </section>

        <div className="bg-surface-container-highest/30 p-6 rounded-2xl border border-outline-variant/10">
          <div className="flex items-start gap-4">
            <span className="material-symbols-outlined text-primary">info</span>
            <p className="text-xs text-on-surface-variant leading-relaxed">
              Gizlilik ayarların Papara deneyimini kişiselleştirmene yardımcı olur. Verilerin KVKK kapsamında korunmaktadır.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
