import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

export default function Istanbulkart() {
  const navigate = useNavigate();
  const [cardNumber, setCardNumber] = useState('');
  const [scanning, setScanning] = useState(false);

  const handleScanNFC = () => {
    setScanning(true);
    setTimeout(() => {
      setScanning(false);
      setCardNumber('6372 1234 5678 9012');
    }, 2000);
  };

  const handleContinue = () => {
    if (cardNumber.length >= 16) {
      navigate('/amount-entry', { state: { type: 'payment', billerName: 'İstanbulkart', cardNumber } });
    }
  };

  const recentTopups = [
    { id: '1', amount: '100,00 ₺', date: 'Bugün, 09:15' },
    { id: '2', amount: '50,00 ₺', date: 'Dün, 17:30' },
  ];

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">İstanbulkart</h1>
          </div>
        </div>
      </header>

      <main className="flex-grow px-6 py-8 max-w-md mx-auto w-full flex flex-col">
        <div className="bg-gradient-to-br from-[#00A1E1] to-[#0077A8] rounded-3xl p-8 mb-10 text-white shadow-lg relative overflow-hidden aspect-[1.58/1] flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <span className="font-bold text-xl italic tracking-widest opacity-80">istanbulkart</span>
            <span className="material-symbols-outlined text-4xl opacity-40">contactless</span>
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] opacity-60 mb-1">KART NUMARASI</p>
            <p className="text-xl font-mono tracking-[0.2em]">{cardNumber || '•••• •••• •••• ••••'}</p>
          </div>
        </div>

        <div className="space-y-6 mb-12">
          <div className="text-center">
            <h2 className="font-bold text-lg mb-2">Bakiye Yükle</h2>
            <p className="text-sm text-on-surface-variant">Kart numaranı gir veya NFC ile okut.</p>
          </div>

          <div className="space-y-4">
            <div className="relative">
              <input 
                type="text" 
                placeholder="Kart Numarası (16 Hane)" 
                value={cardNumber}
                onChange={(e) => setCardNumber(e.target.value)}
                maxLength={19}
                className="w-full bg-surface-container-low border-none rounded-2xl py-4 px-6 text-on-surface placeholder:text-on-surface-variant outline-none focus:ring-1 focus:ring-primary/20 transition-all text-center font-mono tracking-widest"
              />
            </div>

            <button 
              onClick={handleScanNFC}
              disabled={scanning}
              className="w-full py-4 rounded-2xl border-2 border-dashed border-outline-variant flex items-center justify-center gap-3 hover:bg-surface-container-low transition-colors active:scale-[0.98]"
            >
              <span className={`material-symbols-outlined text-primary ${scanning ? 'animate-pulse' : ''}`}>nfc</span>
              <span className="font-bold text-sm">{scanning ? 'Kart Okunuyor...' : 'NFC ile Oku'}</span>
            </button>
          </div>
        </div>

        <section className="mb-12">
          <h3 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-4 px-2">Son Yüklemeler</h3>
          <div className="bg-surface-container-low rounded-2xl overflow-hidden border border-outline-variant/10">
            {recentTopups.map((topup, i) => (
              <div key={topup.id} className={`p-4 flex justify-between items-center ${i !== recentTopups.length - 1 ? 'border-b border-outline-variant/10' : ''}`}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-primary/10 text-primary flex items-center justify-center">
                    <span className="material-symbols-outlined">directions_bus</span>
                  </div>
                  <div>
                    <p className="font-bold text-sm">İstanbulkart Yükleme</p>
                    <p className="text-[10px] text-on-surface-variant font-medium">{topup.date}</p>
                  </div>
                </div>
                <p className="font-bold text-sm">{topup.amount}</p>
              </div>
            ))}
          </div>
        </section>

        <div className="mt-auto pt-10">
          <button 
            onClick={handleContinue}
            disabled={cardNumber.length < 16 || scanning}
            className="w-full bg-primary text-on-primary py-4 rounded-2xl font-bold text-base shadow-lg shadow-primary/20 active:scale-95 transition-transform disabled:opacity-50 disabled:grayscale"
          >
            Devam Et
          </button>
        </div>
      </main>
    </div>
  );
}
