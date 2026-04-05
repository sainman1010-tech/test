import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';

export default function BillPayment() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [selectedBiller, setSelectedBiller] = useState<any | null>(null);
  const [subscriberNo, setSubscriberNo] = useState('');
  const [billers, setBillers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(collection(db, 'system_billers'), orderBy('name', 'asc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as any));
      setBillers(data.filter(b => b.status === 'active'));
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const filteredBillers = billers.filter(biller => 
    (biller.name?.toLowerCase()?.includes(search.toLowerCase()) || false) ||
    (biller.category?.toLowerCase()?.includes(search.toLowerCase()) || false)
  );

  const handleBillerSelect = (biller: any) => {
    setSelectedBiller(biller);
  };

  const handleContinue = () => {
    if (selectedBiller && subscriberNo) {
      navigate('/amount-entry', { 
        state: { 
          type: 'payment', 
          billerName: selectedBiller.name,
          subscriberNo: subscriberNo,
          title: `${selectedBiller.name} Faturası`
        } 
      });
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => selectedBiller ? setSelectedBiller(null) : navigate(-1)} 
              className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150"
            >
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">
              {selectedBiller ? selectedBiller.name : 'Fatura Ödeme'}
            </h1>
          </div>
        </div>
      </header>

      <main className="flex-grow px-6 py-6 max-w-md mx-auto w-full flex flex-col">
        {!selectedBiller ? (
          <>
            <div className="relative mb-8">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-on-surface-variant">search</span>
              </div>
              <input 
                type="text" 
                placeholder="Kurum ara..." 
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-surface-container-highest border-none rounded-2xl py-4 pl-12 pr-4 text-on-surface placeholder:text-on-surface-variant outline-none focus:ring-1 focus:ring-primary/20 transition-all"
              />
            </div>

            <h2 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-4 px-2">KURUMLAR</h2>
            
            <div className="space-y-2">
              {filteredBillers.map((biller) => (
                <div 
                  key={biller.id}
                  onClick={() => handleBillerSelect(biller)}
                  className="bg-surface-container-low p-4 rounded-xl flex items-center justify-between hover:bg-surface-container-high transition-colors cursor-pointer active:scale-[0.98]"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-surface-container-highest rounded-full flex items-center justify-center">
                      <span className="material-symbols-outlined text-primary">{biller.icon}</span>
                    </div>
                    <div>
                      <p className="font-bold text-sm">{biller.name}</p>
                      <p className="text-xs text-on-surface-variant">{biller.category}</p>
                    </div>
                  </div>
                  <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
                </div>
              ))}
              
              {filteredBillers.length === 0 && (
                <div className="text-center py-12 text-on-surface-variant">
                  <span className="material-symbols-outlined text-4xl mb-2 opacity-50">search_off</span>
                  <p className="text-sm">Kurum bulunamadı.</p>
                </div>
              )}
            </div>
          </>
        ) : (
          <div className="flex flex-col h-full">
            <div className="space-y-6 flex-grow">
              <div className="bg-surface-container-low p-8 rounded-3xl text-center border border-outline-variant/10">
                <div className="w-20 h-20 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
                  <span className="material-symbols-outlined text-4xl">{selectedBiller.icon}</span>
                </div>
                <h3 className="text-xl font-bold mb-1">{selectedBiller.name}</h3>
                <p className="text-xs text-on-surface-variant">{selectedBiller.category} Faturası</p>
              </div>

              <div className="space-y-2">
                <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant ml-1">Abone / Tesisat Numarası</label>
                <input 
                  type="text" 
                  placeholder="Abone numaranızı girin" 
                  value={subscriberNo}
                  onChange={(e) => setSubscriberNo(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-surface-container-high border-none rounded-2xl py-4 px-6 text-on-surface placeholder:text-on-surface-variant outline-none focus:ring-1 focus:ring-primary/20 transition-all font-mono tracking-widest"
                />
              </div>

              <div className="p-4 bg-surface-container-highest/30 rounded-2xl border border-outline-variant/10 flex items-start gap-3">
                <span className="material-symbols-outlined text-primary text-sm">info</span>
                <p className="text-[10px] text-on-surface-variant leading-relaxed">
                  Abone numaranızı faturanızın sağ üst köşesinde veya kurumun mobil uygulamasında bulabilirsiniz.
                </p>
              </div>
            </div>

            <button 
              onClick={handleContinue}
              disabled={!subscriberNo}
              className="w-full bg-primary text-on-primary py-4 rounded-2xl font-bold text-base shadow-lg shadow-primary/20 active:scale-95 transition-transform disabled:opacity-50 disabled:grayscale mt-8"
            >
              Borç Sorgula
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
