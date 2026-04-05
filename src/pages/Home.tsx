import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useEffect, useState } from 'react';
import { doc, onSnapshot, collection, query, where, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase';

interface Transaction {
  id: string;
  title: string;
  amount: number;
  type: string;
  icon: string;
  createdAt: any;
}

export default function Home() {
  const navigate = useNavigate();
  const { user, userData } = useAuth();
  const isVerified = userData?.isVerified === true || userData?.isVerified === 'true';
  const firstName = user?.displayName ? user.displayName.split(' ')[0] : 'Kullanıcı';
  const balance = userData?.balance || 0;
  const accountNumber = userData?.accountNumber || '...';
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    if (!user) return;

    // Listen to recent transactions
    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc'),
      limit(3)
    );

    const unsubscribeTransactions = onSnapshot(q, (querySnapshot) => {
      const txs: Transaction[] = [];
      querySnapshot.forEach((doc) => {
        txs.push({ id: doc.id, ...doc.data() } as Transaction);
      });
      setTransactions(txs);
    }, (error) => {
      console.error('Firestore Error: ', JSON.stringify({
        error: error instanceof Error ? error.message : String(error),
        operationType: 'list',
        path: 'transactions'
      }));
    });

    return () => {
      unsubscribeTransactions();
    };
  }, [user]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(amount);
  };

  return (
    <>
      {/* TopAppBar */}
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] font-['Inter'] text-sm font-medium tracking-tight flex justify-between items-center px-6 py-4 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden border-2 border-primary/20 bg-surface-container-high flex items-center justify-center">
            {user?.photoURL ? (
              <img alt="User Profile Photo" className="w-full h-full object-cover" src={user.photoURL}/>
            ) : (
              <span className="material-symbols-outlined text-on-surface-variant">person</span>
            )}
          </div>
          <div className="flex flex-col">
            <span className="text-[#E4E2E4] font-semibold">Merhaba, {firstName}</span>
            {!isVerified && (
              <Link to="/profile" className="flex items-center gap-1 text-[10px] text-error font-bold uppercase tracking-wider bg-error/10 px-2 py-0.5 rounded-full mt-0.5">
                <span className="material-symbols-outlined text-[12px]">warning</span>
                Hesabını Doğrula
              </Link>
            )}
          </div>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/voice-assistant" className="hover:bg-[#1F1F1F] transition-colors p-2 rounded-full active:scale-95 duration-150">
            <span className="material-symbols-outlined text-[#FDFF9D]">mic</span>
          </Link>
          <Link to="/assistant" className="hover:bg-[#1F1F1F] transition-colors p-2 rounded-full active:scale-95 duration-150">
            <span className="material-symbols-outlined text-[#FDFF9D]">smart_toy</span>
          </Link>
          <Link to="/search" className="hover:bg-[#1F1F1F] transition-colors p-2 rounded-full active:scale-95 duration-150">
            <span className="material-symbols-outlined text-[#FDFF9D]">search</span>
          </Link>
          <Link to="/notifications" className="hover:bg-[#1F1F1F] transition-colors p-2 rounded-full active:scale-95 duration-150">
            <span className="material-symbols-outlined text-[#FDFF9D]">notifications</span>
          </Link>
        </div>
      </header>

      <main className="px-6 max-w-xl mx-auto space-y-8 mt-6 pb-12">
        {/* Live Balance Card (Hero Section) */}
        <section className="text-center py-8 relative overflow-hidden rounded-lg">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(253,255,157,0.08),transparent_70%)]"></div>
          <p className="text-on-surface-variant text-[11px] uppercase font-bold tracking-[0.2em] mb-3">Toplam Bakiyem</p>
          <div className="flex flex-col items-center justify-center">
            <h1 className="text-6xl md:text-7xl font-extrabold tracking-tighter text-on-surface flex items-baseline gap-2">
              {formatCurrency(balance).replace('₺', '').trim()}<span className="text-primary font-medium text-4xl"> ₺</span>
            </h1>
            
            {/* Papara Number Section */}
            <div className="mt-4 flex items-center gap-2 bg-surface-container-high/50 px-4 py-2 rounded-full border border-white/5 backdrop-blur-sm group cursor-pointer active:scale-95 transition-all"
                 onClick={() => {
                   navigator.clipboard.writeText(accountNumber);
                   const el = document.getElementById('copy-toast');
                   if (el) {
                     el.classList.remove('opacity-0');
                     setTimeout(() => el.classList.add('opacity-0'), 2000);
                   }
                 }}>
              <span className="text-on-surface-variant text-[10px] font-bold uppercase tracking-widest">Papara No:</span>
              <span className="text-on-surface font-mono font-bold text-sm tracking-widest">{accountNumber}</span>
              <span className="material-symbols-outlined text-primary text-sm group-hover:scale-110 transition-transform">content_copy</span>
            </div>
            
            {/* Copy Toast */}
            <div id="copy-toast" className="fixed top-24 left-1/2 -translate-x-1/2 bg-primary text-on-primary px-4 py-2 rounded-full text-xs font-bold shadow-lg opacity-0 transition-opacity duration-300 pointer-events-none z-[100]">
              Kopyalandı!
            </div>
          </div>
        </section>

        {/* Quick Actions */}
        <nav className="grid grid-cols-5 gap-1 md:gap-4">
          <Link to="/deposit" className="flex flex-col items-center gap-3 group">
            <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-surface-container-high flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-all duration-300 scale-95 active:scale-90">
              <span className="material-symbols-outlined text-xl md:text-2xl">add</span>
            </div>
            <span className="text-[9px] md:text-xs font-bold text-[#E4E2E4] uppercase tracking-wider">Yatır</span>
          </Link>
          
          <div 
            onClick={() => {
              if (isVerified) {
                navigate('/withdraw');
              } else {
                navigate('/profile');
              }
            }}
            className={`flex flex-col items-center gap-3 group cursor-pointer ${!isVerified ? 'opacity-40 grayscale' : ''}`}
          >
            <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-surface-container-high flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-all duration-300 scale-95 active:scale-90">
              <span className="material-symbols-outlined text-xl md:text-2xl">vertical_align_bottom</span>
            </div>
            <span className="text-[9px] md:text-xs font-bold text-[#E4E2E4] uppercase tracking-wider">Çek</span>
          </div>

          <div 
            onClick={() => {
              if (isVerified) {
                navigate('/send-money');
              } else {
                navigate('/profile');
              }
            }}
            className={`flex flex-col items-center gap-3 group cursor-pointer ${!isVerified ? 'opacity-40 grayscale' : ''}`}
          >
            <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-surface-container-high flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-all duration-300 scale-95 active:scale-90">
              <span className="material-symbols-outlined text-xl md:text-2xl">send</span>
            </div>
            <span className="text-[9px] md:text-xs font-bold text-[#E4E2E4] uppercase tracking-wider">Gönder</span>
          </div>

          <div 
            onClick={() => {
              if (isVerified) {
                navigate('/request-money');
              } else {
                navigate('/profile');
              }
            }}
            className={`flex flex-col items-center gap-3 group cursor-pointer ${!isVerified ? 'opacity-40 grayscale' : ''}`}
          >
            <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-surface-container-high flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-all duration-300 scale-95 active:scale-90">
              <span className="material-symbols-outlined text-xl md:text-2xl">request_quote</span>
            </div>
            <span className="text-[9px] md:text-xs font-bold text-[#E4E2E4] uppercase tracking-wider">İste</span>
          </div>

          <Link to="/find-atm" className="flex flex-col items-center gap-3 group">
            <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-surface-container-high flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-all duration-300 scale-95 active:scale-90">
              <span className="material-symbols-outlined text-xl md:text-2xl">location_on</span>
            </div>
            <span className="text-[9px] md:text-xs font-bold text-[#E4E2E4] uppercase tracking-wider">ATM</span>
          </Link>
        </nav>

        {/* Papara Card Summary */}
        <section className="space-y-4">
          <div className="flex justify-between items-center px-1">
            <h2 className="text-xl font-bold tracking-tight">Papara Card</h2>
            <Link to="/cards" className="text-primary text-sm font-bold uppercase tracking-widest">Tümü</Link>
          </div>
          <div className="relative h-56 w-full rounded-lg bg-surface-container-high p-8 flex flex-col justify-between overflow-hidden shadow-2xl">
            <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-primary/10 to-transparent rounded-full -mr-20 -mt-20 blur-3xl"></div>
            <div className="flex justify-between items-start relative z-10">
              <div className="flex flex-col">
                <span className="text-[10px] uppercase font-black tracking-widest text-on-surface-variant mb-1">Bakiyem</span>
                <span className="text-2xl font-bold">{formatCurrency(balance)}</span>
              </div>
              <div className="w-12 h-8 bg-surface-bright/50 rounded flex items-center justify-center">
                <span className="text-[10px] font-bold opacity-50">PAPARA</span>
              </div>
            </div>
            <div className="flex justify-between items-end relative z-10">
              <div className="space-y-1">
                <p className="text-xs font-medium tracking-[0.2em] text-[#E4E2E4]">**** 4892</p>
                <p className="text-[10px] font-bold opacity-40 uppercase">{user?.displayName || 'Kullanıcı'}</p>
              </div>
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full bg-primary/20 border border-primary/40 backdrop-blur-sm"></div>
                <div className="w-8 h-8 rounded-full bg-secondary/10 border border-secondary/20 backdrop-blur-sm"></div>
              </div>
            </div>
          </div>
        </section>

        {/* Son İşlemler (Recent Transactions) */}
        <section className="space-y-6">
          <div className="flex justify-between items-center px-1">
            <h2 className="text-xl font-bold tracking-tight">Son İşlemler</h2>
            <Link to="/transactions">
              <span className="material-symbols-outlined text-on-surface-variant cursor-pointer">sort</span>
            </Link>
          </div>
          <div className="space-y-3">
            {transactions.length === 0 ? (
              <div className="text-center py-8 text-on-surface-variant">
                <span className="material-symbols-outlined text-4xl mb-2 opacity-50">receipt_long</span>
                <p className="text-sm">Henüz bir işleminiz bulunmuyor.</p>
              </div>
            ) : (
              transactions.map((tx) => (
                <div 
                  key={tx.id} 
                  onClick={() => navigate('/transaction-detail', { state: { transaction: tx } })}
                  className="flex items-center justify-between p-4 rounded-lg bg-surface-container-low hover:bg-surface-container-high transition-colors cursor-pointer group"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-surface-container-highest flex items-center justify-center group-hover:scale-110 transition-transform">
                      <span className={`material-symbols-outlined ${tx.type === 'receive' || tx.type === 'deposit' ? 'text-primary' : 'text-error'}`}>
                        {tx.icon || (tx.type === 'receive' || tx.type === 'deposit' ? 'trending_up' : 'trending_down')}
                      </span>
                    </div>
                    <div>
                      <p className="font-bold text-sm">{tx.title}</p>
                      <p className="text-[11px] text-on-surface-variant uppercase font-semibold">
                        {tx.type === 'send' ? 'Para Gönderme' : tx.type === 'receive' ? 'Para Alma' : tx.type === 'deposit' ? 'Para Yatırma' : tx.type === 'withdraw' ? 'Para Çekme' : 'Ödeme'}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold text-sm ${tx.type === 'receive' || tx.type === 'deposit' ? 'text-primary' : ''}`}>
                      {tx.type === 'receive' || tx.type === 'deposit' ? '+' : '-'}{formatCurrency(tx.amount)}
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </section>
      </main>

      {/* FAB for Quick Search (Contextual) */}
      <Link to="/qr-scanner" className="fixed bottom-28 right-6 w-14 h-14 rounded-full bg-primary text-on-primary flex items-center justify-center shadow-2xl active:scale-90 transition-all z-40 md:hidden">
        <span className="material-symbols-outlined font-bold">qr_code_scanner</span>
      </Link>
    </>
  );
}
