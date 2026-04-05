import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

export default function GlobalSearch() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');

  const features = [
    { title: 'Para Gönder', path: '/send-money', icon: 'send' },
    { title: 'Para İste', path: '/request-money', icon: 'call_received' },
    { title: 'Para Yatır', path: '/deposit', icon: 'add_circle' },
    { title: 'Para Çek', path: '/withdraw', icon: 'remove_circle' },
    { title: 'Kartlarım', path: '/cards', icon: 'credit_card' },
    { title: 'Ödemeler', path: '/payments', icon: 'payments' },
    { title: 'Fatura Öde', path: '/bill-payment', icon: 'receipt_long' },
    { title: 'Cashback', path: '/cashback', icon: 'local_offer' },
    { title: 'İstanbulkart', path: '/istanbulkart', icon: 'directions_bus' },
    { title: 'ATM Bul', path: '/find-atm', icon: 'atm' },
    { title: 'Yatırımlar', path: '/investment', icon: 'trending_up' },
    { title: 'Bağış', path: '/donations', icon: 'favorite' },
    { title: 'Oyun Pinleri', path: '/game-pins', icon: 'sports_esports' },
    { title: 'Sigorta', path: '/insurance', icon: 'policy' },
    { title: 'Abonelikler', path: '/subscriptions', icon: 'calendar_today' },
    { title: 'Hediye Kartı', path: '/gift-cards', icon: 'card_giftcard' },
    { title: 'Ortak Hesap', path: '/shared-account', icon: 'group' },
    { title: 'Sesli Asistan', path: '/voice-assistant', icon: 'mic' },
    { title: 'Hesap Ayarları', path: '/settings', icon: 'settings' },
  ];

  const filteredFeatures = features.filter(f => (f.title?.toLowerCase()?.includes(search.toLowerCase()) || false));

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex items-center gap-3 px-6 py-4 w-full">
          <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
            <span className="material-symbols-outlined text-[#FDFF9D]">close</span>
          </button>
          <div className="flex-grow relative">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/60">search</span>
            <input 
              className="w-full bg-surface-container-high rounded-2xl py-3 pl-12 pr-4 border-none focus:ring-2 focus:ring-primary/20 text-on-surface placeholder:text-on-surface-variant/40 outline-none text-sm" 
              placeholder="Hizmet, kişi veya işlem ara..." 
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              autoFocus
            />
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto w-full">
        {search === '' ? (
          <section>
            <h3 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-6 px-2">Sık Kullanılanlar</h3>
            <div className="grid grid-cols-4 gap-4">
              {features.slice(0, 8).map((f, i) => (
                <div 
                  key={i} 
                  onClick={() => navigate(f.path)}
                  className="flex flex-col items-center gap-2 group cursor-pointer"
                >
                  <div className="w-14 h-14 bg-surface-container-low rounded-2xl flex items-center justify-center text-on-surface-variant group-hover:bg-primary/10 group-hover:text-primary transition-all">
                    <span className="material-symbols-outlined text-2xl">{f.icon}</span>
                  </div>
                  <span className="text-[10px] font-bold text-center text-on-surface-variant group-hover:text-on-surface transition-colors">{f.title}</span>
                </div>
              ))}
            </div>
          </section>
        ) : (
          <section className="space-y-2">
            {filteredFeatures.length > 0 ? (
              filteredFeatures.map((f, i) => (
                <div 
                  key={i} 
                  onClick={() => navigate(f.path)}
                  className="bg-surface-container-low p-4 rounded-2xl flex items-center justify-between hover:bg-surface-container-high transition-all cursor-pointer active:scale-[0.98]"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 bg-surface-container-highest rounded-xl flex items-center justify-center text-primary">
                      <span className="material-symbols-outlined">{f.icon}</span>
                    </div>
                    <span className="font-bold text-sm">{f.title}</span>
                  </div>
                  <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
                </div>
              ))
            ) : (
              <div className="text-center py-12">
                <span className="material-symbols-outlined text-4xl text-on-surface-variant mb-4">search_off</span>
                <p className="text-sm text-on-surface-variant">Sonuç bulunamadı.</p>
              </div>
            )}
          </section>
        )}
      </main>
    </div>
  );
}
