import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function AtmDeposit() {
  const navigate = useNavigate();

  return (
    <div className="bg-background text-on-surface min-h-screen pb-10">
      <header className="bg-[#0E0E0E] text-[#FDFF9D] font-['Inter'] text-sm font-medium tracking-tight w-full top-0 sticky z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">ATM'den Yatır</h1>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto">
        <div className="mb-10">
          <h2 className="text-2xl font-bold mb-2">Yöntem Seçin</h2>
          <p className="text-sm text-on-surface-variant">ATM üzerinden bakiye yüklemek için sana en uygun yöntemi seç.</p>
        </div>

        <div className="grid grid-cols-1 gap-4">
          <Link to="/card-deposit" className="group relative flex items-center p-6 rounded-3xl bg-surface-container-low hover:bg-surface-container-high transition-all text-left active:scale-[0.99] border border-outline-variant/5">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors shrink-0">
              <span className="material-symbols-outlined text-primary text-3xl">credit_card</span>
            </div>
            <div className="ml-5 flex-1">
              <h3 className="text-lg font-bold mb-1">Kredi/Banka Kartı İle Yatır</h3>
              <p className="text-xs text-on-surface-variant">Herhangi bir banka kartınla Papara hesabına anında yatır.</p>
            </div>
            <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-colors">chevron_right</span>
          </Link>

          <Link to="/amount-entry" state={{ type: 'deposit', method: 'atm_no_card' }} className="group relative flex items-center p-6 rounded-3xl bg-surface-container-low hover:bg-surface-container-high transition-all text-left active:scale-[0.99] border border-outline-variant/5">
            <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center group-hover:bg-primary/20 transition-colors shrink-0">
              <span className="material-symbols-outlined text-primary text-3xl">atm</span>
            </div>
            <div className="ml-5 flex-1">
              <h3 className="text-lg font-bold mb-1">Kartsız İşlemle Yatır</h3>
              <p className="text-xs text-on-surface-variant">ATM'den Papara numaranı girerek nakit yatır.</p>
            </div>
            <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-colors">chevron_right</span>
          </Link>
        </div>

        <div className="mt-12 p-8 rounded-[2rem] bg-surface-container-high relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-primary/10 rounded-full blur-3xl -mr-16 -mt-16"></div>
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-4">
              <span className="material-symbols-outlined text-primary">location_on</span>
              <h3 className="text-lg font-bold">En Yakın ATM</h3>
            </div>
            <p className="text-sm text-on-surface-variant leading-relaxed mb-6">Sana en yakın ATM'yi bularak hemen para yatırmaya başlayabilirsin.</p>
            <Link to="/find-atm" className="inline-flex items-center text-primary text-sm font-bold uppercase tracking-widest hover:underline">
              ATM BUL <span className="material-symbols-outlined ml-1 text-sm">arrow_forward</span>
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
