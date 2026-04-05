import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

export default function AmountEntry() {
  const location = useLocation();
  const fixedAmount = location.state?.fixedAmount;
  const [amount, setAmount] = useState(fixedAmount?.toString().replace('.', ',') || location.state?.amount?.toString().replace('.', ',') || '0');
  const navigate = useNavigate();
  const transactionType = location.state?.type || 'send'; // 'send', 'deposit', 'withdraw'
  const [systemSettings, setSystemSettings] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'system', 'settings'), (doc) => {
      if (doc.exists()) {
        setSystemSettings(doc.data());
      }
    });
    return () => unsubscribe();
  }, []);

  const handleKeyPress = (key: string) => {
    if (fixedAmount) return;
    setError(null);
    if (key === 'backspace') {
      setAmount(prev => prev.length > 1 ? prev.slice(0, -1) : '0');
    } else if (key === ',') {
      if (!amount.includes(',')) {
        setAmount(prev => prev + ',');
      }
    } else {
      setAmount(prev => prev === '0' ? key : prev + key);
    }
  };

  const handleQuickAdd = (val: number) => {
    if (fixedAmount) return;
    setError(null);
    const current = parseFloat(amount.replace(',', '.')) || 0;
    setAmount((current + val).toString().replace('.', ','));
  };

  const handleContinue = () => {
    const numAmount = parseFloat(amount.replace(',', '.'));
    
    if (systemSettings) {
      if (transactionType === 'deposit') {
        if (systemSettings.minDeposit && numAmount < systemSettings.minDeposit) {
          setError(`Minimum para yatırma tutarı ${systemSettings.minDeposit} ₺'dir.`);
          return;
        }
        if (systemSettings.maxDeposit && numAmount > systemSettings.maxDeposit) {
          setError(`Maksimum para yatırma tutarı ${systemSettings.maxDeposit} ₺'dir.`);
          return;
        }
      } else if (transactionType === 'withdraw') {
        if (systemSettings.minWithdraw && numAmount < systemSettings.minWithdraw) {
          setError(`Minimum para çekme tutarı ${systemSettings.minWithdraw} ₺'dir.`);
          return;
        }
        if (systemSettings.maxWithdraw && numAmount > systemSettings.maxWithdraw) {
          setError(`Maksimum para çekme tutarı ${systemSettings.maxWithdraw} ₺'dir.`);
          return;
        }
      } else if (transactionType === 'payment') {
        if (systemSettings.minPayment && numAmount < systemSettings.minPayment) {
          setError(`Minimum ödeme tutarı ${systemSettings.minPayment} ₺'dir.`);
          return;
        }
        if (systemSettings.maxPayment && numAmount > systemSettings.maxPayment) {
          setError(`Maksimum ödeme tutarı ${systemSettings.maxPayment} ₺'dir.`);
          return;
        }
      }
    }

    navigate('/transaction-confirm', { 
      state: { 
        amount: numAmount, 
        type: transactionType,
        subType: location.state?.subType,
        gameId: location.state?.gameId,
        pinIndex: location.state?.pinIndex,
        recipient: location.state?.recipient,
        billerName: location.state?.billerName,
        subscriberNo: location.state?.subscriberNo,
        title: location.state?.title,
        message: location.state?.message,
        cardNumber: location.state?.cardNumber,
        method: location.state?.method
      } 
    });
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">close</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">Tutar Gir</h1>
          </div>
        </div>
      </header>

      <main className="flex-grow flex flex-col px-6 pt-8 pb-6 max-w-md mx-auto w-full">
        <div className="flex-grow flex flex-col justify-center items-center">
          <div className="text-center mb-8">
            <p className="text-on-surface-variant text-sm font-medium mb-2">
              {transactionType === 'send' ? 'Gönderilecek Tutar' : transactionType === 'deposit' ? 'Yatırılacak Tutar' : transactionType === 'payment' ? 'Ödenecek Tutar' : 'Çekilecek Tutar'}
            </p>
            <div className="flex items-baseline justify-center gap-1">
              <span className="text-5xl font-bold tracking-tighter">{amount}</span>
              <span className="text-2xl font-medium text-on-surface-variant">₺</span>
            </div>
            {fixedAmount && (
              <p className="text-[10px] text-primary font-bold uppercase tracking-widest mt-2">SABİT TUTAR</p>
            )}
            {error && <p className="text-error text-sm mt-4 font-medium">{error}</p>}
          </div>

          {!fixedAmount && (
            <div className="flex gap-3 mb-12 w-full justify-center">
              <button onClick={() => handleQuickAdd(100)} className="px-5 py-2 rounded-full bg-surface-container-high font-bold text-sm hover:bg-surface-container-highest transition-colors active:scale-95">+100</button>
              <button onClick={() => handleQuickAdd(500)} className="px-5 py-2 rounded-full bg-surface-container-high font-bold text-sm hover:bg-surface-container-highest transition-colors active:scale-95">+500</button>
              <button onClick={() => handleQuickAdd(1000)} className="px-5 py-2 rounded-full bg-surface-container-high font-bold text-sm hover:bg-surface-container-highest transition-colors active:scale-95">+1.000</button>
            </div>
          )}
        </div>

        <div className="mt-auto">
          {!fixedAmount && (
            <div className="grid grid-cols-3 gap-y-6 gap-x-4 mb-8">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9].map(num => (
                <button key={num} onClick={() => handleKeyPress(num.toString())} className="h-14 flex items-center justify-center text-2xl font-medium rounded-xl hover:bg-surface-container-low active:bg-surface-container-high transition-colors">
                  {num}
                </button>
              ))}
              <button onClick={() => handleKeyPress(',')} className="h-14 flex items-center justify-center text-2xl font-medium rounded-xl hover:bg-surface-container-low active:bg-surface-container-high transition-colors">
                ,
              </button>
              <button onClick={() => handleKeyPress('0')} className="h-14 flex items-center justify-center text-2xl font-medium rounded-xl hover:bg-surface-container-low active:bg-surface-container-high transition-colors">
                0
              </button>
              <button onClick={() => handleKeyPress('backspace')} className="h-14 flex items-center justify-center text-2xl font-medium rounded-xl hover:bg-surface-container-low active:bg-surface-container-high transition-colors text-on-surface-variant">
                <span className="material-symbols-outlined">backspace</span>
              </button>
            </div>
          )}

          <button onClick={handleContinue} disabled={amount === '0'} className={`w-full py-4 rounded-full font-bold text-center block transition-all ${amount !== '0' ? 'bg-primary text-on-primary active:scale-[0.98]' : 'bg-surface-container-highest text-on-surface-variant opacity-50 pointer-events-none'}`}>
            Devam Et
          </button>
        </div>
      </main>
    </div>
  );
}
