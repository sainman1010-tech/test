import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';

export default function Insurance() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'my-insurances' | 'buy'>('buy');
  const [insuranceTypes, setInsuranceTypes] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'system_insurance'), orderBy('name', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      setInsuranceTypes(data.filter(i => i.status === 'active'));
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
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">Sigorta</h1>
          </div>
        </div>
        
        <div className="flex px-6 border-b border-outline-variant/10 bg-[#0E0E0E]">
          <button 
            onClick={() => setActiveTab('buy')}
            className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-all relative ${activeTab === 'buy' ? 'text-[#FDFF9D]' : 'text-on-surface-variant/60'}`}
          >
            Sigorta Al
            {activeTab === 'buy' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FDFF9D]"></div>}
          </button>
          <button 
            onClick={() => setActiveTab('my-insurances')}
            className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-all relative ${activeTab === 'my-insurances' ? 'text-[#FDFF9D]' : 'text-on-surface-variant/60'}`}
          >
            Sigortalarım
            {activeTab === 'my-insurances' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FDFF9D]"></div>}
          </button>
        </div>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto w-full">
        {activeTab === 'buy' ? (
          <div className="space-y-4">
            <div className="relative h-48 rounded-3xl overflow-hidden mb-8 group cursor-pointer">
              <img 
                src="https://images.unsplash.com/photo-1450101499163-c8848c66ca85?q=80&w=1000&auto=format&fit=crop" 
                alt="Insurance Banner" 
                className="w-full h-full object-cover opacity-60 group-hover:scale-105 transition-transform duration-700"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-black via-black/40 to-transparent"></div>
              <div className="absolute inset-0 p-8 flex flex-col justify-center max-w-[70%]">
                <h2 className="text-2xl font-black text-white leading-tight mb-2 italic">Geleceğini Güvence Altına Al</h2>
                <p className="text-xs text-white/70 font-medium leading-relaxed">Papara Sigorta ile en uygun fiyatlarla tam koruma sağla.</p>
              </div>
            </div>

            <h3 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-4 px-2">Sigorta Türleri</h3>
            <div className="grid grid-cols-1 gap-3">
              {insuranceTypes.map(type => (
                <div 
                  key={type.id} 
                  className="bg-surface-container-low p-5 rounded-2xl flex items-center justify-between hover:bg-surface-container-high transition-all cursor-pointer group active:scale-[0.98]"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                      <span className="material-symbols-outlined text-2xl">{type.icon}</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-sm mb-0.5">{type.name}</h4>
                      <p className="text-[10px] text-on-surface-variant leading-relaxed">{type.description}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-bold text-primary">{type.price}</p>
                    <span className="material-symbols-outlined text-on-surface-variant text-sm">chevron_right</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-surface-container-highest rounded-full flex items-center justify-center mb-6 opacity-20">
              <span className="material-symbols-outlined text-4xl">policy</span>
            </div>
            <h3 className="text-lg font-bold mb-2">Henüz bir sigortan yok</h3>
            <p className="text-sm text-on-surface-variant max-w-[240px] leading-relaxed">
              Hemen bir sigorta alarak kendini ve sevdiklerini korumaya başlayabilirsin.
            </p>
            <button 
              onClick={() => setActiveTab('buy')}
              className="mt-8 bg-primary text-on-primary px-8 py-3 rounded-xl font-bold text-sm active:scale-95 transition-transform"
            >
              Sigorta Türlerini Gör
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
