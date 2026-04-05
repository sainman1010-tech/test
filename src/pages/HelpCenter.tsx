import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { collection, onSnapshot, query, orderBy, where, limit } from 'firebase/firestore';
import { db } from '../firebase';

export default function HelpCenter() {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [popularArticles, setPopularArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const q = query(
      collection(db, 'help_articles'), 
      where('status', '==', 'published'),
      orderBy('views', 'desc'),
      limit(5)
    );
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setPopularArticles(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const categories = [
    { icon: 'account_balance_wallet', title: 'Hesap ve Kartlar', description: 'Hesap açma, kart başvurusu ve yönetimi' },
    { icon: 'payments', title: 'Para Transferi', description: 'Para gönderme, isteme ve alma işlemleri' },
    { icon: 'receipt_long', title: 'Ödemeler', description: 'Fatura, İstanbulkart ve diğer ödemeler' },
    { icon: 'security', title: 'Güvenlik', description: 'Şifre işlemleri ve hesap güvenliği' },
    { icon: 'local_offer', title: 'Cashback', description: 'Harcaırken kazanma fırsatları' },
    { icon: 'help', title: 'Diğer', description: 'Genel sorular ve destek' },
  ];

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">Yardım Merkezi</h1>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto w-full">
        <div className="mb-10 text-center">
          <h2 className="text-3xl font-bold mb-4">Sana nasıl yardımcı olabiliriz?</h2>
          <div className="relative max-w-md mx-auto">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/60">search</span>
            <input 
              className="w-full bg-surface-container-high rounded-2xl py-4 pl-12 pr-4 border-none focus:ring-2 focus:ring-primary/20 text-on-surface placeholder:text-on-surface-variant/40 outline-none" 
              placeholder="Sorunu buraya yazabilirsin..." 
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-12">
          {categories.map((cat, i) => (
            <div key={i} className="bg-surface-container-low p-6 rounded-2xl flex items-start gap-4 hover:bg-surface-container-high transition-colors cursor-pointer group">
              <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary shrink-0 group-hover:scale-110 transition-transform">
                <span className="material-symbols-outlined text-2xl">{cat.icon}</span>
              </div>
              <div>
                <h3 className="font-bold text-base mb-1">{cat.title}</h3>
                <p className="text-xs text-on-surface-variant leading-relaxed">{cat.description}</p>
              </div>
            </div>
          ))}
        </div>

        <section className="mb-12">
          <h2 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-4 px-2">Popüler Sorular</h2>
          <div className="bg-surface-container-low rounded-2xl overflow-hidden border border-outline-variant/10">
            {popularArticles.map((article, i) => (
              <button key={article.id} className={`w-full p-5 flex justify-between items-center hover:bg-surface-container-high transition-colors group ${i !== popularArticles.length - 1 ? 'border-b border-outline-variant/10' : ''}`}>
                <div className="text-left">
                  <p className="font-bold text-sm mb-0.5">{article.title}</p>
                  <p className="text-[10px] text-on-surface-variant font-medium">{article.views} görüntülenme</p>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant group-hover:translate-x-1 transition-transform">chevron_right</span>
              </button>
            ))}
          </div>
        </section>

        <section className="bg-surface-container-highest/30 rounded-3xl p-8 text-center border border-outline-variant/10">
          <h3 className="text-xl font-bold mb-2">Hala yardıma mı ihtiyacın var?</h3>
          <p className="text-sm text-on-surface-variant mb-6">Müşteri hizmetlerimize 7/24 ulaşabilirsin.</p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <button 
              onClick={() => navigate('/support-chat')}
              className="bg-primary text-on-primary px-8 py-3 rounded-xl font-bold text-sm active:scale-95 transition-transform flex items-center justify-center gap-2"
            >
              <span className="material-symbols-outlined text-sm">chat</span>
              Canlı Destek
            </button>
            <button className="bg-surface-container-highest text-on-surface px-8 py-3 rounded-xl font-bold text-sm active:scale-95 transition-transform flex items-center justify-center gap-2">
              <span className="material-symbols-outlined text-sm">mail</span>
              destek@papara.com
            </button>
          </div>
        </section>
      </main>
    </div>
  );
}
