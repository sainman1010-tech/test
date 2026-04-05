import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useEffect, useState } from 'react';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: string;
  icon: string;
  createdAt: any;
}

export default function Transactions() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const txs: Transaction[] = [];
      querySnapshot.forEach((doc) => {
        txs.push({ id: doc.id, ...doc.data() } as Transaction);
      });
      setTransactions(txs);
      setLoading(false);
    }, (error) => {
      console.error('Firestore Error: ', JSON.stringify({
        error: error instanceof Error ? error.message : String(error),
        operationType: 'list',
        path: 'transactions'
      }));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const filteredTransactions = transactions.filter(tx => 
    (tx.title?.toLowerCase()?.includes(search.toLowerCase()) || false) ||
    (tx.amount?.toString()?.includes(search) || false)
  );

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(amount);
  };

  const formatDate = (timestamp: any) => {
    if (!timestamp || !timestamp.toDate) return 'Şimdi';
    const date = timestamp.toDate();
    return new Intl.DateTimeFormat('tr-TR', { day: 'numeric', month: 'long' }).format(date);
  };

  return (
    <>
      <header className="bg-[#0E0E0E] text-[#FDFF9D] font-['Inter'] text-sm font-medium tracking-tight w-full top-0 sticky flex justify-between items-center px-6 py-4 z-40">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden border border-outline-variant/30 flex items-center justify-center bg-surface-container-high">
            {user?.photoURL ? (
              <img className="w-full h-full object-cover" alt="Profile" src={user.photoURL}/>
            ) : (
              <span className="material-symbols-outlined text-on-surface-variant">person</span>
            )}
          </div>
          <span className="text-[#FDFF9D] font-bold text-xl">Papara</span>
        </div>
        <Link to="/notifications" className="hover:bg-[#1F1F1F] transition-colors p-2 rounded-full scale-95 active:duration-150 cursor-pointer">
          <span className="material-symbols-outlined text-2xl">notifications</span>
        </Link>
      </header>

      <main className="px-6 mt-4 max-w-2xl mx-auto pb-32">
        <div className="mb-8">
          <h1 className="text-[2.75rem] font-bold leading-tight tracking-tight mb-2">Son İşlemler</h1>
          <p className="text-on-surface-variant text-sm font-medium opacity-80">Finansal hareketlerinizin detaylı dökümü.</p>
        </div>

        <div className="flex gap-3 mb-10">
          <div className="flex-1 relative">
            <span className="material-symbols-outlined absolute left-4 top-1/2 -translate-y-1/2 text-on-surface-variant/60 text-xl">search</span>
            <input 
              className="w-full bg-surface-container-highest rounded-lg py-4 pl-12 pr-4 border-none focus:ring-2 focus:ring-primary/20 text-on-surface placeholder:text-on-surface-variant/40 transition-all outline-none" 
              placeholder="İşlemlerde ara..." 
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <button className="bg-surface-container-highest w-14 h-14 flex items-center justify-center rounded-lg hover:bg-surface-bright transition-all active:scale-95">
            <span className="material-symbols-outlined text-on-surface">tune</span>
          </button>
        </div>

        <div className="space-y-10">
          <section>
            <div className="space-y-2">
              {loading ? (
                <div className="text-center py-8 text-on-surface-variant">Yükleniyor...</div>
              ) : filteredTransactions.length === 0 ? (
                <div className="text-center py-8 text-on-surface-variant">
                  <span className="material-symbols-outlined text-4xl mb-2 opacity-50">receipt_long</span>
                  <p className="text-sm">{search ? 'Aranan kriterlere uygun işlem bulunamadı.' : 'Henüz bir işleminiz bulunmuyor.'}</p>
                </div>
              ) : (
                filteredTransactions.map((tx) => (
                  <div 
                    key={tx.id} 
                    onClick={() => navigate('/transaction-detail', { state: { transaction: tx } })}
                    className="group bg-surface-container-low hover:bg-surface-container-high p-5 rounded-lg flex items-center justify-between transition-all cursor-pointer active:scale-[0.98]"
                  >
                    <div className="flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-surface-container-highest flex items-center justify-center">
                        <span className={`material-symbols-outlined ${tx.type === 'receive' || tx.type === 'deposit' ? 'text-primary' : 'text-error'}`}>
                          {tx.icon || (tx.type === 'receive' || tx.type === 'deposit' ? 'arrow_downward' : 'arrow_upward')}
                        </span>
                      </div>
                      <div>
                        <h3 className="font-bold text-base leading-none mb-1 text-on-surface">{tx.title}</h3>
                        <p className="text-[0.6875rem] font-bold uppercase tracking-wider text-on-surface-variant/60">
                          {tx.type === 'send' ? 'Para Gönderme' : tx.type === 'receive' ? 'Para Alma' : tx.type === 'deposit' ? 'Para Yatırma' : tx.type === 'withdraw' ? 'Para Çekme' : 'Ödeme'} • {formatDate(tx.createdAt)}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className={`text-lg font-bold ${tx.type === 'receive' || tx.type === 'deposit' ? 'text-primary' : 'text-on-surface'}`}>
                        {tx.type === 'receive' || tx.type === 'deposit' ? '+' : '-'}{formatCurrency(tx.amount)}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
