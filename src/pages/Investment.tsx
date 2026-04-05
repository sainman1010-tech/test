import { useNavigate } from 'react-router-dom';
import { useState } from 'react';

export default function Investment() {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'stocks' | 'gold' | 'crypto'>('stocks');

  const stocks = [
    { symbol: 'THYAO', name: 'Türk Hava Yolları', price: '284,50', change: '+2.45%', up: true },
    { symbol: 'ASELS', name: 'Aselsan', price: '52,15', change: '-1.12%', up: false },
    { symbol: 'EREGL', name: 'Erdemir', price: '45,80', change: '+0.85%', up: true },
    { symbol: 'KCHOL', name: 'Koç Holding', price: '162,30', change: '+3.10%', up: true },
  ];

  const crypto = [
    { symbol: 'BTC', name: 'Bitcoin', price: '64.250,00', change: '+1.20%', up: true },
    { symbol: 'ETH', name: 'Ethereum', price: '3.450,00', change: '-0.45%', up: false },
    { symbol: 'SOL', name: 'Solana', price: '145,20', change: '+5.60%', up: true },
  ];

  const marketNews = [
    { id: '1', title: 'Fed faiz kararını açıkladı', source: 'Bloomberg', time: '2 saat önce' },
    { id: '2', title: 'Borsa İstanbul rekor tazeledi', source: 'Reuters', time: '4 saat önce' },
  ];

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">Yatırımlar</h1>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto w-full">
        {/* Portfolio Summary */}
        <section className="bg-surface-container-low p-6 rounded-3xl border border-outline-variant/10 mb-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2"></div>
          <p className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-2">Toplam Yatırım Bakiyesi</p>
          <div className="flex items-baseline gap-2 mb-4">
            <h2 className="text-4xl font-black">12.450,00</h2>
            <span className="text-xl font-medium text-on-surface-variant italic">₺</span>
          </div>
          <div className="flex items-center gap-2 text-primary text-sm font-bold">
            <span className="material-symbols-outlined text-sm">trending_up</span>
            <span>+840,50 ₺ (Bugün)</span>
          </div>
        </section>

        {/* Tabs */}
        <div className="flex bg-surface-container-high p-1 rounded-2xl mb-8">
          {(['stocks', 'gold', 'crypto'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-widest transition-all ${
                activeTab === tab ? 'bg-primary text-on-primary shadow-lg' : 'text-on-surface-variant hover:text-on-surface'
              }`}
            >
              {tab === 'stocks' ? 'Hisseler' : tab === 'gold' ? 'Altın' : 'Kripto'}
            </button>
          ))}
        </div>

        {/* Content */}
        <div className="space-y-4 mb-12">
          {activeTab === 'stocks' && stocks.map((stock, i) => (
            <div key={i} className="bg-surface-container-low p-4 rounded-2xl flex items-center justify-between hover:bg-surface-container-high transition-all cursor-pointer active:scale-[0.98]">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-surface-container-highest rounded-xl flex items-center justify-center font-black text-xs text-primary">
                  {stock.symbol}
                </div>
                <div>
                  <h4 className="font-bold text-sm">{stock.name}</h4>
                  <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-widest">{stock.symbol}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-sm">{stock.price} ₺</p>
                <p className={`text-[10px] font-bold ${stock.up ? 'text-primary' : 'text-error'}`}>
                  {stock.change}
                </p>
              </div>
            </div>
          ))}

          {activeTab === 'gold' && (
            <div className="space-y-4">
              <div className="bg-surface-container-low p-6 rounded-2xl border border-outline-variant/10 flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-amber-400/10 text-amber-400 rounded-full flex items-center justify-center">
                    <span className="material-symbols-outlined text-3xl">workspace_premium</span>
                  </div>
                  <div>
                    <h4 className="font-bold text-base">Gram Altın</h4>
                    <p className="text-xs text-on-surface-variant">24 Ayar Saflık</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-bold text-lg">2.450,00 ₺</p>
                  <p className="text-xs text-primary font-bold">+1.20%</p>
                </div>
              </div>
              <button className="w-full bg-primary text-on-primary py-4 rounded-2xl font-bold text-sm shadow-lg shadow-primary/20 active:scale-95 transition-all">
                Altın Al / Sat
              </button>
            </div>
          )}

          {activeTab === 'crypto' && crypto.map((coin, i) => (
            <div key={i} className="bg-surface-container-low p-4 rounded-2xl flex items-center justify-between hover:bg-surface-container-high transition-all cursor-pointer active:scale-[0.98]">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-surface-container-highest rounded-xl flex items-center justify-center font-black text-xs text-secondary">
                  {coin.symbol}
                </div>
                <div>
                  <h4 className="font-bold text-sm">{coin.name}</h4>
                  <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-widest">{coin.symbol}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="font-bold text-sm">{coin.price} $</p>
                <p className={`text-[10px] font-bold ${coin.up ? 'text-primary' : 'text-error'}`}>
                  {coin.change}
                </p>
              </div>
            </div>
          ))}
        </div>

        {/* Market News */}
        <section className="mb-12">
          <h3 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase px-2 mb-4">Piyasa Haberleri</h3>
          <div className="bg-surface-container-low rounded-2xl overflow-hidden border border-outline-variant/10">
            {marketNews.map((news, i) => (
              <div key={news.id} className={`p-4 hover:bg-surface-container-high transition-colors cursor-pointer ${i !== marketNews.length - 1 ? 'border-b border-outline-variant/10' : ''}`}>
                <p className="font-bold text-sm mb-1">{news.title}</p>
                <div className="flex items-center gap-2 text-[10px] text-on-surface-variant font-medium">
                  <span>{news.source}</span>
                  <span className="w-1 h-1 bg-on-surface-variant/20 rounded-full"></span>
                  <span>{news.time}</span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Info Banner */}
        <div className="bg-surface-container-highest/30 p-6 rounded-3xl border border-outline-variant/10 flex items-start gap-4">
          <span className="material-symbols-outlined text-primary">info</span>
          <p className="text-xs text-on-surface-variant leading-relaxed">
            Yatırım işlemleri Papara aracılığıyla yetkili kuruluşlar tarafından gerçekleştirilmektedir. Yatırımlarınızın değeri piyasa koşullarına göre değişkenlik gösterebilir.
          </p>
        </div>
      </main>
    </div>
  );
}
