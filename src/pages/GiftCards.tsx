import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';

export default function GiftCards() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [giftCards, setGiftCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'system_giftcards'), orderBy('name', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      setGiftCards(data.filter(g => g.status === 'active'));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const categories = [
    { id: '1', name: 'Oyun', icon: 'sports_esports' },
    { id: '2', name: 'Alışveriş', icon: 'shopping_bag' },
    { id: '3', name: 'Eğlence', icon: 'movie' },
    { id: '4', name: 'Yemek', icon: 'restaurant' },
  ];

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">Hediye Kartları</h1>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto w-full">
        <div className="relative mb-8">
          <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/60">search</span>
          <input 
            className="w-full bg-surface-container-high rounded-2xl py-4 pl-12 pr-4 border-none focus:ring-2 focus:ring-primary/20 text-on-surface placeholder:text-on-surface-variant/40 outline-none" 
            placeholder="Marka ara..." 
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex gap-3 overflow-x-auto pb-4 no-scrollbar mb-8">
          {categories.map(cat => (
            <button key={cat.id} className="flex items-center gap-2 bg-surface-container-low px-4 py-3 rounded-xl hover:bg-surface-container-high transition-colors whitespace-nowrap active:scale-95">
              <span className="material-symbols-outlined text-primary text-xl">{cat.icon}</span>
              <span className="text-xs font-bold">{cat.name}</span>
            </button>
          ))}
        </div>

        <h3 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-4 px-2">Popüler Markalar</h3>
        <div className="grid grid-cols-1 gap-3">
          {giftCards.map(card => (
            <div key={card.id} className="bg-surface-container-low p-5 rounded-2xl flex items-center justify-between group hover:bg-surface-container-high transition-all cursor-pointer active:scale-[0.98]">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-surface-container-highest overflow-hidden flex items-center justify-center border border-outline-variant/10">
                  {card.imageUrl ? (
                    <img src={card.imageUrl} alt={card.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="material-symbols-outlined text-primary">shopping_bag</span>
                  )}
                </div>
                <div>
                  <h4 className="font-bold text-sm">{card.name}</h4>
                  <p className="text-[10px] text-on-surface-variant font-medium">{card.brand}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs font-bold text-primary">{card.price}</p>
                <span className="material-symbols-outlined text-on-surface-variant text-sm">chevron_right</span>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-12 bg-surface-container-highest/30 rounded-3xl p-8 text-center border border-outline-variant/10">
          <h3 className="text-xl font-bold mb-2">Hediye Kartın mı var?</h3>
          <p className="text-sm text-on-surface-variant mb-6 leading-relaxed">Sana gönderilen hediye kartını Papara hesabına tanımlayarak hemen kullanmaya başlayabilirsin.</p>
          <button className="bg-primary text-on-primary px-8 py-3 rounded-xl font-bold text-sm active:scale-95 transition-transform">
            Kart Tanımla
          </button>
        </div>
      </main>
    </div>
  );
}
