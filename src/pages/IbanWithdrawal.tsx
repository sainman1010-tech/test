import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { doc, updateDoc, increment, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

export default function IbanWithdrawal() {
  const navigate = useNavigate();
  const { user, userData } = useAuth();
  const [iban, setIban] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const formatIban = (value: string) => {
    const v = value.replace(/\s+/g, '').toUpperCase();
    const parts = v.match(/.{1,4}/g);
    return parts ? parts.join(' ') : v;
  };

  const handleIbanChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatIban(e.target.value);
    if (formatted.length <= 34) { // TR IBANs are 26 chars, but let's be flexible
      setIban(formatted);
    }
  };

  const handleWithdraw = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !userData) return;

    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      setError('Lütfen geçerli bir tutar girin.');
      return;
    }

    if (numAmount > userData.balance) {
      setError('Yetersiz bakiye.');
      return;
    }

    if (iban.replace(/\s/g, '').length < 15) {
      setError('Lütfen geçerli bir IBAN girin.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Update user balance
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, {
        balance: increment(-numAmount)
      });

      // Add transaction record
      await addDoc(collection(db, 'transactions'), {
        userId: user.uid,
        type: 'withdraw',
        amount: numAmount,
        title: 'Para Çekme',
        description: `${iban.slice(0, 4)}...${iban.slice(-4)} IBAN'ına transfer`,
        iban: iban,
        status: 'completed',
        createdAt: serverTimestamp()
      });

      setSuccess(true);
      setTimeout(() => navigate('/'), 3000);
    } catch (err) {
      console.error('Withdrawal error:', err);
      setError('İşlem sırasında bir hata oluştu. Lütfen tekrar deneyin.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="bg-background min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <motion.div 
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          className="w-24 h-24 bg-green-500 rounded-full flex items-center justify-center mb-6 shadow-lg shadow-green-500/20"
        >
          <span className="material-symbols-outlined text-white text-5xl">check</span>
        </motion.div>
        <h2 className="text-2xl font-bold mb-2">İşlem Başarılı!</h2>
        <p className="text-on-surface-variant">Para çekme talebiniz alındı. Bakiyeniz güncellendi.</p>
        <p className="text-xs text-on-surface-variant mt-4">Ana sayfaya yönlendiriliyorsunuz...</p>
      </div>
    );
  }

  return (
    <div className="bg-background text-on-surface min-h-screen flex flex-col">
      <header className="bg-[#0E0E0E] text-[#FDFF9D] font-['Inter'] text-sm font-medium tracking-tight w-full top-0 sticky z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">IBAN'a Çek</h1>
          </div>
        </div>
      </header>

      <main className="flex-grow px-6 py-8 max-w-2xl mx-auto w-full">
        <div className="mb-8">
          <h2 className="text-2xl font-bold mb-2">Transfer Bilgileri</h2>
          <p className="text-sm text-on-surface-variant">Parayı göndermek istediğiniz IBAN numarasını ve tutarı girin.</p>
        </div>

        <form onSubmit={handleWithdraw} className="space-y-6">
          <div className="space-y-4">
            <div className="bg-surface-container-low p-4 rounded-2xl border border-outline-variant/10 focus-within:border-primary transition-colors">
              <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">IBAN</label>
              <input
                type="text"
                value={iban}
                onChange={handleIbanChange}
                placeholder="TR00 0000 0000 0000 0000 0000 00"
                className="w-full bg-transparent border-none outline-none font-mono font-bold text-lg tracking-wider placeholder:text-on-surface-variant/30"
                required
              />
            </div>

            <div className="bg-surface-container-low p-4 rounded-2xl border border-outline-variant/10 focus-within:border-primary transition-colors">
              <label className="block text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">TUTAR (TL)</label>
              <div className="flex items-center">
                <input
                  type="number"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0.00"
                  className="w-full bg-transparent border-none outline-none font-bold text-2xl placeholder:text-on-surface-variant/30"
                  required
                />
                <span className="text-xl font-bold text-primary ml-2">₺</span>
              </div>
            </div>

            <div className="flex justify-between items-center px-2">
              <span className="text-xs text-on-surface-variant">Mevcut Bakiye:</span>
              <span className="text-sm font-bold">₺{userData?.balance.toLocaleString('tr-TR', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              className="p-4 bg-error/10 text-error rounded-2xl text-sm font-medium flex items-center gap-3"
            >
              <span className="material-symbols-outlined text-lg">error</span>
              {error}
            </motion.div>
          )}

          <div className="pt-4">
            <button
              type="submit"
              disabled={loading || !iban || !amount}
              className="w-full bg-primary text-on-primary py-4 rounded-2xl font-bold text-lg shadow-lg shadow-primary/20 active:scale-95 transition-all disabled:opacity-50 disabled:active:scale-100 flex items-center justify-center gap-2"
            >
              {loading ? (
                <div className="w-6 h-6 border-3 border-on-primary border-t-transparent rounded-full animate-spin"></div>
              ) : (
                <>
                  <span>Devam Et</span>
                  <span className="material-symbols-outlined">arrow_forward</span>
                </>
              )}
            </button>
          </div>
        </form>

        <div className="mt-8 p-6 bg-surface-container-low rounded-3xl border border-outline-variant/10">
          <h4 className="font-bold text-sm mb-3 flex items-center gap-2">
            <span className="material-symbols-outlined text-primary text-lg">info</span>
            Önemli
          </h4>
          <ul className="space-y-3">
            <li className="flex gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0"></span>
              <p className="text-xs text-on-surface-variant leading-relaxed">Sadece kendi adına kayıtlı banka hesaplarına çekim yapabilirsin.</p>
            </li>
            <li className="flex gap-3">
              <span className="w-1.5 h-1.5 rounded-full bg-primary mt-1.5 shrink-0"></span>
              <p className="text-xs text-on-surface-variant leading-relaxed">İşleminiz banka mesai saatleri içerisinde gerçekleşecektir.</p>
            </li>
          </ul>
        </div>
      </main>
    </div>
  );
}
