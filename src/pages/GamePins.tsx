import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../firebase';

export default function GamePins() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [games, setGames] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedGame, setSelectedGame] = useState<any | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'game_pins'), where('status', '==', 'active'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const gamesData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setGames(gamesData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching games:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredGames = games.filter(g => (g.name?.toLowerCase()?.includes(search.toLowerCase()) || false));

  const handlePackageSelect = (pkg: any, idx: number) => {
    navigate('/amount-entry', { 
      state: { 
        type: 'payment', 
        subType: 'game_pin',
        gameId: selectedGame?.id,
        pinIndex: idx,
        title: `${selectedGame?.name} - ${pkg.amount} ${selectedGame?.name.includes('Valorant') ? 'VP' : selectedGame?.name.includes('LoL') ? 'RP' : 'Birim'}`,
        fixedAmount: pkg.price
      } 
    });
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
            <button 
              onClick={() => selectedGame ? setSelectedGame(null) : navigate(-1)} 
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150"
            >
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">
              {selectedGame ? selectedGame.name : 'Oyun & Dijital Kod'}
            </h1>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto w-full">
        {!selectedGame ? (
          <>
            <div className="relative mb-8">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/60">search</span>
              <input 
                className="w-full bg-surface-container-high rounded-2xl py-4 pl-12 pr-4 border-none focus:ring-2 focus:ring-primary/20 text-on-surface placeholder:text-on-surface-variant/40 outline-none" 
                placeholder="Oyun veya platform ara..." 
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4 mb-12">
              {filteredGames.map(game => (
                <div 
                  key={game.id} 
                  onClick={() => setSelectedGame(game)}
                  className="bg-surface-container-low rounded-2xl p-4 flex flex-col items-center text-center hover:bg-surface-container-high transition-all cursor-pointer active:scale-95 group"
                >
                  <div className="w-20 h-20 rounded-2xl overflow-hidden mb-4 shadow-lg group-hover:scale-105 transition-transform bg-white/5 flex items-center justify-center">
                    {game.image ? (
                      <img src={game.image} alt={game.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <span className="material-symbols-outlined text-4xl text-primary">videogame_asset</span>
                    )}
                  </div>
                  <h3 className="font-bold text-sm mb-1">{game.name}</h3>
                  <p className="text-[10px] text-on-surface-variant uppercase font-bold tracking-widest">{game.publisher}</p>
                </div>
              ))}
              {filteredGames.length === 0 && (
                <div className="col-span-2 text-center py-10 text-on-surface-variant">
                  Oyun bulunamadı.
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="space-y-6">
            <div className="bg-surface-container-low p-6 rounded-3xl flex items-center gap-6 border border-outline-variant/10">
              <div className="w-24 h-24 rounded-2xl overflow-hidden shadow-xl shrink-0 bg-white/5 flex items-center justify-center">
                {selectedGame.image ? (
                  <img src={selectedGame.image} alt={selectedGame.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <span className="material-symbols-outlined text-4xl text-primary">videogame_asset</span>
                )}
              </div>
              <div>
                <h2 className="text-2xl font-black mb-1">{selectedGame.name}</h2>
                <p className="text-xs text-on-surface-variant font-bold uppercase tracking-widest">{selectedGame.publisher}</p>
              </div>
            </div>

            <h3 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-4 px-2">PAKET SEÇİN</h3>
            
            <div className="grid grid-cols-1 gap-3">
              {selectedGame.pins?.map((pkg: any, idx: number) => (
                <div 
                  key={idx}
                  onClick={() => handlePackageSelect(pkg, idx)}
                  className="bg-surface-container-low p-5 rounded-2xl flex items-center justify-between hover:bg-surface-container-high transition-all cursor-pointer active:scale-[0.98] border border-outline-variant/5"
                >
                  <span className="font-bold text-sm">{pkg.amount} {selectedGame.name.includes('Valorant') ? 'VP' : selectedGame.name.includes('LoL') ? 'RP' : 'Birim'}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-black text-primary">{pkg.price},00 ₺</span>
                    <span className="material-symbols-outlined text-on-surface-variant text-sm">chevron_right</span>
                  </div>
                </div>
              ))}
            </div>

            <div className="p-6 bg-surface-container-highest/30 rounded-3xl border border-outline-variant/10 flex items-start gap-4">
              <span className="material-symbols-outlined text-primary">info</span>
              <p className="text-xs text-on-surface-variant leading-relaxed">
                Satın aldığınız kodlar anında Papara hesabınıza ve e-posta adresinize gönderilir. Kodları ilgili platformun "Kodu Kullan" bölümünden aktif edebilirsiniz.
              </p>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
