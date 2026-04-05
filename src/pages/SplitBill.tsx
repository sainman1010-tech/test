import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function SplitBill() {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const transaction = location.state?.transaction;
  const [friends, setFriends] = useState([
    { id: '1', name: 'Ahmet Yılmaz', selected: false },
    { id: '2', name: 'Ayşe Demir', selected: false },
    { id: '3', name: 'Mehmet Kaya', selected: false },
    { id: '4', name: 'Zeynep Çelik', selected: false },
  ]);

  if (!transaction) {
    return (
      <div className="bg-surface text-on-surface min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <p>İşlem bilgisi bulunamadı.</p>
        <button onClick={() => navigate(-1)} className="mt-4 text-primary font-bold">Geri Dön</button>
      </div>
    );
  }

  const toggleFriend = (id: string) => {
    setFriends(prev => prev.map(f => f.id === id ? { ...f, selected: !f.selected } : f));
  };

  const selectedCount = friends.filter(f => f.selected).length;
  const totalPeople = selectedCount + 1; // Friends + User
  const perPerson = transaction.amount / totalPeople;

  const recentSplits = [
    { id: '1', name: 'Akşam Yemeği', amount: '450,00 ₺', date: 'Bugün' },
    { id: '2', name: 'Sinema Bileti', amount: '120,00 ₺', date: 'Dün' },
  ];

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">close</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">Harcamayı Bölüş</h1>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-md mx-auto w-full flex flex-col h-[calc(100vh-72px)]">
        <div className="bg-surface-container-low p-6 rounded-2xl mb-8 border border-outline-variant/10">
          <p className="text-on-surface-variant text-xs uppercase font-bold tracking-widest mb-2">Toplam Harcama</p>
          <div className="flex items-baseline gap-1">
            <h2 className="text-3xl font-black">{transaction.amount.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</h2>
            <span className="text-lg font-medium text-on-surface-variant italic">₺</span>
          </div>
          <p className="text-sm font-medium mt-1 text-on-surface">{transaction.title}</p>
        </div>

        <div className="flex-grow overflow-y-auto no-scrollbar mb-6">
          <h3 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-4 px-2">Arkadaşlarını Seç</h3>
          <div className="space-y-2 mb-8">
            {friends.map(friend => (
              <div 
                key={friend.id} 
                onClick={() => toggleFriend(friend.id)}
                className={`p-4 rounded-xl flex items-center justify-between transition-all cursor-pointer ${friend.selected ? 'bg-primary/10 border border-primary/20' : 'bg-surface-container-low border border-transparent'}`}
              >
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-on-surface-variant font-bold text-sm">
                    {friend.name.split(' ').map(n => n[0]).join('')}
                  </div>
                  <span className="font-bold text-sm">{friend.name}</span>
                </div>
                <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${friend.selected ? 'bg-primary border-primary' : 'border-outline-variant'}`}>
                  {friend.selected && <span className="material-symbols-outlined text-on-primary text-sm font-bold">check</span>}
                </div>
              </div>
            ))}
          </div>

          <h3 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-4 px-2">Son Bölüştürmeler</h3>
          <div className="bg-surface-container-low rounded-2xl overflow-hidden border border-outline-variant/10">
            {recentSplits.map((split, i) => (
              <div key={split.id} className={`p-4 flex justify-between items-center ${i !== recentSplits.length - 1 ? 'border-b border-outline-variant/10' : ''}`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined">groups</span>
                  </div>
                  <div>
                    <p className="font-bold text-sm">{split.name}</p>
                    <p className="text-[10px] text-on-surface-variant font-medium">{split.date}</p>
                  </div>
                </div>
                <p className="font-bold text-sm">{split.amount}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="mt-auto space-y-6">
          <div className="bg-surface-container-highest/30 p-5 rounded-2xl border border-outline-variant/10">
            <div className="flex justify-between items-center mb-1">
              <span className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">Kişi Başı Tutar</span>
              <span className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">{totalPeople} Kişi</span>
            </div>
            <div className="flex items-baseline gap-1">
              <h2 className="text-2xl font-black text-primary">{perPerson.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</h2>
              <span className="text-sm font-medium text-primary italic">₺</span>
            </div>
          </div>

          <button 
            disabled={selectedCount === 0}
            onClick={() => navigate('/profile')}
            className={`w-full py-4 rounded-2xl font-bold text-base shadow-lg transition-all active:scale-95 ${selectedCount > 0 ? 'bg-primary text-on-primary shadow-primary/20' : 'bg-surface-container-highest text-on-surface-variant opacity-50 pointer-events-none'}`}
          >
            İstek Gönder
          </button>
        </div>
      </main>
    </div>
  );
}
