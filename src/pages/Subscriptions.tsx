import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';

export default function Subscriptions() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'active' | 'past'>('active');
  const [subscriptions, setSubscriptions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'system_subscriptions'), orderBy('name', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      setSubscriptions(data.filter(s => s.status === 'active'));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">Abonelikler</h1>
          </div>
          <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95">
            <span className="material-symbols-outlined text-[#FDFF9D]">add</span>
          </button>
        </div>
        
        <div className="flex px-6 border-b border-outline-variant/10 bg-[#0E0E0E]">
          <button 
            onClick={() => setActiveTab('active')}
            className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-all relative ${activeTab === 'active' ? 'text-[#FDFF9D]' : 'text-on-surface-variant/60'}`}
          >
            Aktif
            {activeTab === 'active' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FDFF9D]"></div>}
          </button>
          <button 
            onClick={() => setActiveTab('past')}
            className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-all relative ${activeTab === 'past' ? 'text-[#FDFF9D]' : 'text-on-surface-variant/60'}`}
          >
            Geçmiş
            {activeTab === 'past' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FDFF9D]"></div>}
          </button>
        </div>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto w-full">
        <div className="bg-surface-container-low rounded-3xl p-6 mb-8 border border-outline-variant/10">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">Aylık Toplam</h3>
            <span className="text-primary font-bold">289,97 ₺</span>
          </div>
          <div className="w-full bg-surface-container-highest h-2 rounded-full overflow-hidden">
            <div className="bg-primary h-full w-[65%]"></div>
          </div>
          <p className="text-[10px] text-on-surface-variant mt-3 font-medium">Toplam bütçenin %65'i aboneliklere ayrıldı.</p>
        </div>

        <div className="space-y-3">
          {subscriptions.map(sub => (
            <div key={sub.id} className="bg-surface-container-low p-4 rounded-2xl flex items-center justify-between group hover:bg-surface-container-high transition-all cursor-pointer active:scale-[0.98]">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-xl bg-surface-container-highest overflow-hidden flex items-center justify-center border border-outline-variant/10">
                  {sub.imageUrl ? (
                    <img src={sub.imageUrl} alt={sub.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="material-symbols-outlined text-primary">tv</span>
                  )}
                </div>
                <div>
                  <h4 className="font-bold text-sm">{sub.name}</h4>
                  <p className="text-[10px] text-on-surface-variant font-medium">{sub.date}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-sm">{sub.price}</p>
                <span className="text-[10px] text-primary font-bold uppercase tracking-tighter">Aktif</span>
              </div>
            </div>
          ))}
        </div>

        <button className="w-full mt-10 py-4 rounded-2xl border border-outline-variant/20 text-on-surface-variant text-sm font-bold flex items-center justify-center gap-2 hover:bg-surface-container-low transition-colors">
          <span className="material-symbols-outlined text-sm">history</span>
          Ödeme Geçmişini Gör
        </button>
      </main>
    </div>
  );
}
