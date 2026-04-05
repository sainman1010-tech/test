import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

export default function SharedAccount() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'my-accounts' | 'invitations'>('my-accounts');

  const sharedAccounts = [
    { id: '1', name: 'Ev Giderleri', balance: '1.250,00 ₺', members: 3, icon: 'home' },
    { id: '2', name: 'Tatil Fonu', balance: '4.500,00 ₺', members: 4, icon: 'beach_access' },
  ];

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">Ortak Hesap</h1>
          </div>
          <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95">
            <span className="material-symbols-outlined text-[#FDFF9D]">add</span>
          </button>
        </div>
        
        <div className="flex px-6 border-b border-outline-variant/10 bg-[#0E0E0E]">
          <button 
            onClick={() => setActiveTab('my-accounts')}
            className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-all relative ${activeTab === 'my-accounts' ? 'text-[#FDFF9D]' : 'text-on-surface-variant/60'}`}
          >
            Hesaplarım
            {activeTab === 'my-accounts' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FDFF9D]"></div>}
          </button>
          <button 
            onClick={() => setActiveTab('invitations')}
            className={`flex-1 py-4 text-xs font-bold uppercase tracking-widest transition-all relative ${activeTab === 'invitations' ? 'text-[#FDFF9D]' : 'text-on-surface-variant/60'}`}
          >
            Davetler
            {activeTab === 'invitations' && <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#FDFF9D]"></div>}
          </button>
        </div>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto w-full">
        {activeTab === 'my-accounts' ? (
          <div className="space-y-4">
            <div className="bg-surface-container-low p-8 rounded-3xl text-center border border-outline-variant/10 mb-8">
              <h2 className="text-2xl font-black italic mb-2">Birlikte Harca, Birlikte Yönet</h2>
              <p className="text-xs text-on-surface-variant leading-relaxed">Arkadaşlarınla veya ailenle ortak hesap aç, harcamaları şeffafça takip et.</p>
              <button className="mt-6 bg-primary text-on-primary px-8 py-3 rounded-xl font-bold text-sm active:scale-95 transition-transform">
                Yeni Ortak Hesap Aç
              </button>
            </div>

            <h3 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-4 px-2">Aktif Ortak Hesaplar</h3>
            <div className="grid grid-cols-1 gap-3">
              {sharedAccounts.map(acc => (
                <div key={acc.id} className="bg-surface-container-low p-5 rounded-2xl flex items-center justify-between group hover:bg-surface-container-high transition-all cursor-pointer active:scale-[0.98]">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                      <span className="material-symbols-outlined text-2xl">{acc.icon}</span>
                    </div>
                    <div>
                      <h4 className="font-bold text-sm mb-0.5">{acc.name}</h4>
                      <p className="text-[10px] text-on-surface-variant leading-relaxed">{acc.members} Üye</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-on-surface">{acc.balance}</p>
                    <span className="material-symbols-outlined text-on-surface-variant text-sm">chevron_right</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-20 h-20 bg-surface-container-highest rounded-full flex items-center justify-center mb-6 opacity-20">
              <span className="material-symbols-outlined text-4xl">mail</span>
            </div>
            <h3 className="text-lg font-bold mb-2">Bekleyen davetin yok</h3>
            <p className="text-sm text-on-surface-variant max-w-[240px] leading-relaxed">
              Bir ortak hesaba davet edildiğinde burada görünecektir.
            </p>
          </div>
        )}
      </main>
    </div>
  );
}
