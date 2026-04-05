import { useNavigate } from 'react-router-dom';

const CASHBACK_OFFERS = [
  { id: 1, name: 'Netflix', percentage: 10, icon: 'movie', color: 'bg-red-600', description: 'Her ay 100 TL\'ye kadar %10 nakit iade.' },
  { id: 2, name: 'Spotify', percentage: 15, icon: 'music_note', color: 'bg-green-500', description: 'Premium üyeliğinde %15 nakit iade.' },
  { id: 3, name: 'YouTube Premium', percentage: 10, icon: 'play_circle', color: 'bg-red-500', description: 'Aboneliğinde %10 nakit iade.' },
  { id: 4, name: 'Steam', percentage: 5, icon: 'sports_esports', color: 'bg-blue-900', description: 'Oyun alışverişlerinde %5 nakit iade.' },
  { id: 5, name: 'Burger King', percentage: 10, icon: 'restaurant', color: 'bg-orange-600', description: 'Seçili menülerde %10 nakit iade.' },
  { id: 6, name: 'CarrefourSA', percentage: 3, icon: 'shopping_basket', color: 'bg-blue-600', description: 'Market alışverişlerinde %3 nakit iade.' },
];

const FEATURED_OFFERS = [
  { id: 1, name: 'Trendyol', percentage: 5, image: 'https://picsum.photos/seed/trendyol/400/200' },
  { id: 2, name: 'Hepsiburada', percentage: 3, image: 'https://picsum.photos/seed/hepsiburada/400/200' },
];

export default function Cashback() {
  const navigate = useNavigate();

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col pb-12">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">Cashback</h1>
          </div>
        </div>
      </header>

      <main className="flex-grow px-6 pt-6 max-w-2xl mx-auto w-full">
        <div className="bg-gradient-to-br from-primary to-primary-dim rounded-3xl p-8 mb-8 text-on-primary shadow-lg shadow-primary/20 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
          <h2 className="text-2xl font-bold mb-2">Harcadıkça Kazan</h2>
          <p className="text-on-primary/80 text-sm leading-relaxed mb-6">Papara Card ile yapacağın harcamalarda anında nakit iade kazan, bütçeni koru.</p>
          <div className="flex items-end gap-1">
            <span className="text-4xl font-bold">0,00</span>
            <span className="text-xl font-bold mb-1">₺</span>
            <span className="text-xs font-medium ml-2 mb-1.5 opacity-80">Bu ay kazanılan</span>
          </div>
        </div>

        <div className="mb-8 overflow-x-auto flex gap-4 pb-4 no-scrollbar">
          {FEATURED_OFFERS.map(offer => (
            <div key={offer.id} className="min-w-[280px] h-40 rounded-3xl relative overflow-hidden group cursor-pointer shrink-0">
              <img src={offer.image} alt={offer.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-6 flex flex-col justify-end">
                <p className="text-white font-black text-xl">{offer.name}</p>
                <p className="text-primary font-bold text-sm">%{offer.percentage} Cashback</p>
              </div>
            </div>
          ))}
        </div>

        <h3 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-4 px-2">AKTİF FIRSATLAR</h3>
        
        <div className="grid grid-cols-1 gap-3">
          {CASHBACK_OFFERS.map((offer) => (
            <div key={offer.id} className="bg-surface-container-low p-5 rounded-2xl flex items-center gap-4 hover:bg-surface-container-high transition-colors cursor-pointer group">
              <div className={`w-14 h-14 ${offer.color} rounded-2xl flex items-center justify-center text-white shrink-0 shadow-sm group-hover:scale-105 transition-transform`}>
                <span className="material-symbols-outlined text-2xl">{offer.icon}</span>
              </div>
              <div className="flex-grow">
                <div className="flex justify-between items-center mb-1">
                  <h4 className="font-bold text-base">{offer.name}</h4>
                  <span className="bg-primary/10 text-primary px-2 py-0.5 rounded-lg text-xs font-bold">%{offer.percentage}</span>
                </div>
                <p className="text-xs text-on-surface-variant leading-relaxed">{offer.description}</p>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 p-6 bg-surface-container-highest/30 rounded-2xl border border-outline-variant/10">
          <div className="flex items-center gap-3 mb-3">
            <span className="material-symbols-outlined text-primary">info</span>
            <h4 className="font-bold text-sm">Nasıl Çalışır?</h4>
          </div>
          <ul className="space-y-3 text-xs text-on-surface-variant">
            <li className="flex gap-2">
              <span className="text-primary font-bold">•</span>
              Papara Card ile anlaşmalı markalardan alışveriş yap.
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-bold">•</span>
              Ödemen tamamlandığında nakit iaden anında hesabına yansısın.
            </li>
            <li className="flex gap-2">
              <span className="text-primary font-bold">•</span>
              Her ay yenilenen limitlerle kazanmaya devam et.
            </li>
          </ul>
        </div>
      </main>
    </div>
  );
}
