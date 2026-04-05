import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db } from '../firebase';

export default function Donations() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [charities, setCharities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCharity, setSelectedCharity] = useState<any | null>(null);
  const [message, setMessage] = useState('');

  useEffect(() => {
    const q = query(collection(db, 'charities'), where('status', '==', 'active'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const charitiesData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCharities(charitiesData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching charities:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredCharities = charities.filter(c => (c.name?.toLowerCase()?.includes(search.toLowerCase()) || false));

  const handleContinue = () => {
    if (selectedCharity) {
      navigate('/amount-entry', { 
        state: { 
          type: 'payment', 
          title: `${selectedCharity.name} Bağışı`,
          message: message
        } 
      });
    }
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
              onClick={() => selectedCharity ? setSelectedCharity(null) : navigate(-1)} 
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150"
            >
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">
              {selectedCharity ? selectedCharity.name : 'Bağış'}
            </h1>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto w-full">
        {!selectedCharity ? (
          <>
            <div className="relative mb-8">
              <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/60">search</span>
              <input 
                className="w-full bg-surface-container-high rounded-2xl py-4 pl-12 pr-4 border-none focus:ring-2 focus:ring-primary/20 text-on-surface placeholder:text-on-surface-variant/40 outline-none" 
                placeholder="Kurum ara..." 
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {filteredCharities.map(charity => (
                <div 
                  key={charity.id} 
                  onClick={() => setSelectedCharity(charity)}
                  className="bg-surface-container-low rounded-2xl p-4 flex flex-col items-center text-center hover:bg-surface-container-high transition-all cursor-pointer active:scale-95 group"
                >
                  <div className="w-16 h-16 rounded-full overflow-hidden mb-4 shadow-lg group-hover:scale-105 transition-transform bg-white/5 flex items-center justify-center">
                    {charity.image ? (
                      <img src={charity.image} alt={charity.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    ) : (
                      <span className="material-symbols-outlined text-3xl text-primary">volunteer_activism</span>
                    )}
                  </div>
                  <h3 className="font-bold text-sm mb-1">{charity.name}</h3>
                  <p className="text-[10px] text-on-surface-variant uppercase font-bold tracking-widest">{charity.category}</p>
                </div>
              ))}
              {filteredCharities.length === 0 && (
                <div className="col-span-2 text-center py-10 text-on-surface-variant">
                  Bağış kurumu bulunamadı.
                </div>
              )}
            </div>

            <section className="mt-12 bg-surface-container-highest/30 p-8 rounded-3xl text-center border border-outline-variant/10">
              <div className="w-16 h-16 bg-error/10 text-error rounded-full flex items-center justify-center mx-auto mb-4">
                <span className="material-symbols-outlined text-3xl">favorite</span>
              </div>
              <h3 className="text-xl font-bold mb-2">Düzenli Bağış Yap</h3>
              <p className="text-sm text-on-surface-variant mb-6">Her ay otomatik bağış yaparak iyiliği sürekli kılabilirsin.</p>
              <button className="bg-primary text-on-primary px-8 py-3 rounded-xl font-bold text-sm active:scale-95 transition-transform">
                Planlı Bağış Oluştur
              </button>
            </section>
          </>
        ) : (
          <div className="space-y-8">
            <div className="bg-surface-container-low p-8 rounded-3xl text-center border border-outline-variant/10">
              <div className="w-24 h-24 rounded-full overflow-hidden mx-auto mb-4 shadow-xl bg-white/5 flex items-center justify-center">
                {selectedCharity.image ? (
                  <img src={selectedCharity.image} alt={selectedCharity.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                ) : (
                  <span className="material-symbols-outlined text-4xl text-primary">volunteer_activism</span>
                )}
              </div>
              <h2 className="text-2xl font-black mb-1">{selectedCharity.name}</h2>
              <p className="text-xs text-on-surface-variant font-bold uppercase tracking-widest">{selectedCharity.category}</p>
              <p className="text-sm text-on-surface-variant mt-4">{selectedCharity.description}</p>
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant ml-1">Bağış Notu (Opsiyonel)</label>
              <textarea 
                placeholder="Bağışınızla birlikte iletmek istediğiniz bir mesaj var mı?" 
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                rows={4}
                className="w-full bg-surface-container-high border-none rounded-2xl py-4 px-6 text-on-surface placeholder:text-on-surface-variant outline-none focus:ring-1 focus:ring-primary/20 transition-all resize-none text-sm"
              />
            </div>

            <button 
              onClick={handleContinue}
              className="w-full bg-primary text-on-primary py-4 rounded-2xl font-bold text-base shadow-lg shadow-primary/20 active:scale-95 transition-transform mt-8"
            >
              Bağış Tutarı Gir
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
