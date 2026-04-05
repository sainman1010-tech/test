import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Payments() {
  const { user, userData } = useAuth();
  const isVerified = userData?.isVerified === true || userData?.isVerified === 'true';

  return (
    <>
      <header className="bg-[#0E0E0E] text-[#FDFF9D] font-['Inter'] text-sm font-medium tracking-tight w-full top-0 sticky z-50 flex justify-between items-center px-6 py-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-surface-container-highest flex items-center justify-center">
            {user?.photoURL ? (
              <img alt="User Profile Photo" className="w-full h-full object-cover" src={user.photoURL}/>
            ) : (
              <span className="material-symbols-outlined text-on-surface-variant">person</span>
            )}
          </div>
          <span className="text-[#FDFF9D] font-bold text-xl tracking-tighter">papara</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/notifications" className="hover:bg-[#1F1F1F] transition-colors p-2 rounded-full scale-95 active:duration-150">
            <span className="material-symbols-outlined text-[#FDFF9D]">notifications</span>
          </Link>
        </div>
      </header>

      <main className="px-6 pb-32 max-w-2xl mx-auto">
        <section className="mt-4 mb-8">
          <div className="relative group">
            <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none">
              <span className="material-symbols-outlined text-on-surface-variant group-focus-within:text-primary transition-colors">search</span>
            </div>
            <input className="w-full bg-surface-container-highest border-none rounded-xl py-4 pl-12 pr-4 text-on-surface placeholder:text-on-surface-variant focus:ring-1 focus:ring-primary/20 transition-all text-sm outline-none" placeholder="Kurum veya hizmet ara..." type="text"/>
          </div>
        </section>

        <section className="mb-10">
          <div className="grid grid-cols-5 gap-2">
            <Link to="/deposit" className="flex flex-col items-center gap-2 group">
              <div className="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-all duration-300 active:scale-90">
                <span className="material-symbols-outlined text-xl">add</span>
              </div>
              <span className="text-[10px] font-bold text-[#E4E2E4] uppercase tracking-wider">Ekle</span>
            </Link>
            <Link to="/deposit" className="flex flex-col items-center gap-2 group">
              <div className="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-all duration-300 active:scale-90">
                <span className="material-symbols-outlined text-xl">payments</span>
              </div>
              <span className="text-[10px] font-bold text-[#E4E2E4] uppercase tracking-wider">Yatır</span>
            </Link>
            <Link to={isVerified ? "/withdraw" : "/profile"} className={`flex flex-col items-center gap-2 group ${!isVerified ? 'opacity-40 grayscale' : ''}`}>
              <div className="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-all duration-300 active:scale-90">
                <span className="material-symbols-outlined text-xl">vertical_align_bottom</span>
              </div>
              <span className="text-[10px] font-bold text-[#E4E2E4] uppercase tracking-wider">Çek</span>
            </Link>
            <Link to={isVerified ? "/send-money" : "/profile"} className={`flex flex-col items-center gap-2 group ${!isVerified ? 'opacity-40 grayscale' : ''}`}>
              <div className="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-all duration-300 active:scale-90">
                <span className="material-symbols-outlined text-xl">send</span>
              </div>
              <span className="text-[10px] font-bold text-[#E4E2E4] uppercase tracking-wider">Gönder</span>
            </Link>
            <Link to="/find-atm" className="flex flex-col items-center gap-2 group">
              <div className="w-12 h-12 rounded-full bg-surface-container-high flex items-center justify-center group-hover:bg-primary group-hover:text-on-primary transition-all duration-300 active:scale-90">
                <span className="material-symbols-outlined text-xl">location_on</span>
              </div>
              <span className="text-[10px] font-bold text-[#E4E2E4] uppercase tracking-wider">ATM</span>
            </Link>
          </div>
        </section>

        <section className="mb-10">
          <h3 className="text-xl font-bold text-white mb-6">Kategoriler</h3>
          <div className={`grid grid-cols-2 gap-4 ${!isVerified ? 'opacity-40 grayscale pointer-events-none' : ''}`}>
            {!isVerified && (
              <div className="col-span-2 p-4 bg-error/10 text-error rounded-lg border border-error/20 mb-2">
                <p className="text-xs font-bold text-center">Bu kategorileri kullanmak için hesabınızı doğrulayın.</p>
              </div>
            )}
            <Link to="/bill-payment" className="col-span-2 aspect-[21/9] bg-surface-container-low rounded-lg p-6 flex items-center justify-between group hover:bg-surface-container-high transition-all">
              <div>
                <span className="material-symbols-outlined text-primary text-4xl mb-2" style={{ fontVariationSettings: "'FILL' 1" }}>receipt_long</span>
                <h4 className="font-bold text-lg">Fatura</h4>
                <p className="text-xs text-on-surface-variant">Elektrik, su, doğalgaz ve diğerleri</p>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant group-hover:translate-x-1 transition-transform">chevron_right</span>
            </Link>

            <Link to="/cashback" className="aspect-square bg-surface-container-low rounded-lg p-5 flex flex-col justify-between hover:bg-surface-container-high transition-all">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <span className="material-symbols-outlined text-primary" style={{ fontVariationSettings: "'FILL' 1" }}>local_offer</span>
              </div>
              <div>
                <h4 className="font-bold text-sm">Cashback</h4>
                <p className="text-[10px] text-on-surface-variant leading-tight">Harcadıkça kazan</p>
              </div>
            </Link>

            <Link to="/game-pins" className="aspect-square bg-surface-container-low rounded-lg p-5 flex flex-col justify-between hover:bg-surface-container-high transition-all">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">sports_esports</span>
              </div>
              <div>
                <h4 className="font-bold text-sm">Oyun</h4>
                <p className="text-[10px] text-on-surface-variant leading-tight">E-pin ve dijital kodlar</p>
              </div>
            </Link>

            <Link to="/istanbulkart" className="aspect-square bg-surface-container-low rounded-lg p-5 flex flex-col justify-between hover:bg-surface-container-high transition-all">
              <div className="w-10 h-10 bg-[#00A1E1]/10 rounded-full flex items-center justify-center">
                <span className="material-symbols-outlined text-[#00A1E1]">directions_bus</span>
              </div>
              <div>
                <h4 className="font-bold text-sm">İstanbulkart</h4>
                <p className="text-[10px] text-on-surface-variant leading-tight">Bakiye yükleme ve NFC</p>
              </div>
            </Link>

            <Link to="/donations" className="aspect-square bg-surface-container-low rounded-lg p-5 flex flex-col justify-between hover:bg-surface-container-high transition-all">
              <div className="w-10 h-10 bg-error/10 rounded-full flex items-center justify-center">
                <span className="material-symbols-outlined text-error">favorite</span>
              </div>
              <div>
                <h4 className="font-bold text-sm">Bağış</h4>
                <p className="text-[10px] text-on-surface-variant leading-tight">Sivil toplum kuruluşları</p>
              </div>
            </Link>

            <Link to="/investment" className="aspect-square bg-surface-container-low rounded-lg p-5 flex flex-col justify-between hover:bg-surface-container-high transition-all">
              <div className="w-10 h-10 bg-tertiary/10 rounded-full flex items-center justify-center">
                <span className="material-symbols-outlined text-tertiary">trending_up</span>
              </div>
              <div>
                <h4 className="font-bold text-sm">Yatırım</h4>
                <p className="text-[10px] text-on-surface-variant leading-tight">Hisse, altın ve kripto</p>
              </div>
            </Link>

            <Link to="/insurance" className="aspect-square bg-surface-container-low rounded-lg p-5 flex flex-col justify-between hover:bg-surface-container-high transition-all">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">policy</span>
              </div>
              <div>
                <h4 className="font-bold text-sm">Sigorta</h4>
                <p className="text-[10px] text-on-surface-variant leading-tight">Geleceğini güvenceye al</p>
              </div>
            </Link>

            <Link to="/subscriptions" className="aspect-square bg-surface-container-low rounded-lg p-5 flex flex-col justify-between hover:bg-surface-container-high transition-all">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">calendar_today</span>
              </div>
              <div>
                <h4 className="font-bold text-sm">Abonelikler</h4>
                <p className="text-[10px] text-on-surface-variant leading-tight">Ödemelerini takip et</p>
              </div>
            </Link>

            <Link to="/gift-cards" className="aspect-square bg-surface-container-low rounded-lg p-5 flex flex-col justify-between hover:bg-surface-container-high transition-all">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">card_giftcard</span>
              </div>
              <div>
                <h4 className="font-bold text-sm">Hediye Kartı</h4>
                <p className="text-[10px] text-on-surface-variant leading-tight">Dijital kodlar ve kartlar</p>
              </div>
            </Link>

            <Link to="/shared-account" className="aspect-square bg-surface-container-low rounded-lg p-5 flex flex-col justify-between hover:bg-surface-container-high transition-all">
              <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                <span className="material-symbols-outlined text-primary">group</span>
              </div>
              <div>
                <h4 className="font-bold text-sm">Ortak Hesap</h4>
                <p className="text-[10px] text-on-surface-variant leading-tight">Birlikte harca ve yönet</p>
              </div>
            </Link>
          </div>
        </section>

        <section className="mb-10">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-xl font-bold text-white">Sık Yapılan Ödemeler</h3>
            <button className="text-primary text-xs font-bold uppercase tracking-wider">Tümünü Gör</button>
          </div>
          <div className="space-y-3">
            <Link to="/amount-entry" state={{ type: 'payment' }} className="bg-surface-container-low p-4 rounded-lg flex items-center justify-between group cursor-pointer active:scale-[0.98] transition-all">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-surface-container-highest rounded-full flex items-center justify-center overflow-hidden border border-white/5">
                  <img alt="Spotify Logo" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuDIDXpu54q9jQL5PKv45AEY58jHEqRFDZKKXjWOgU7awW9KiJiE1SmC2uQgMqUdPCP5pacUPZ-ZQffspA-hT6KXl6Gwb9BQscPjjBF-wSh6SPlhcacLkt4yPP0AeGEdrpCJ3kpPq5HFpjizPma_t-8ZSG5ZaqAzKeSe_6pLaNTMorLMWtT_sWnffWhUjQcj0zgeELI8VmTK1_5DsSVMs3nvQyZZRUE5WZe_liEdRqCFGR7ngH9u33t_Im94jzcV085Y8c1NS5E_3DQb"/>
                </div>
                <div>
                  <h5 className="font-bold text-sm">Spotify Premium</h5>
                  <p className="text-xs text-on-surface-variant">Abonelik Ödemesi</p>
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-sm">59,99 ₺</div>
                <div className="text-[10px] text-on-surface-variant uppercase tracking-tighter">Her Ayın 15'i</div>
              </div>
            </Link>

            <Link to="/amount-entry" state={{ type: 'payment' }} className="bg-surface-container-low p-4 rounded-lg flex items-center justify-between group cursor-pointer active:scale-[0.98] transition-all">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-surface-container-highest rounded-full flex items-center justify-center overflow-hidden border border-white/5">
                  <img alt="İSKİ Logo" className="w-full h-full object-cover" src="https://lh3.googleusercontent.com/aida-public/AB6AXuA7BTk8s6VOe24GRl6OPQIoOracYO7yZPi0b_sueUDAYnI09_-poqvJj0kXxjhJY9AYOQPLm_AH6d0hkyWSFFhUkS7VeZj6HkD9FTn9cJJAMBaN2dc287Whs5LLTZG4LeEm9JanFZalJ8xmMBkeDZq68B99lpteV4yoVh19hTYaHsb0goqNrF6pP3bzj4O72pAyxSmz58b5tm4oQIlk70CI7ihTxnFJ6uy73a78GAcccQtit_oh6T-JxL0FHooayp8-X3ibJe3a0bVS"/>
                </div>
                <div>
                  <h5 className="font-bold text-sm">İSKİ Su Faturası</h5>
                  <p className="text-xs text-on-surface-variant">24823... Abone No</p>
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-sm">184,50 ₺</div>
                <div className="text-[10px] text-primary uppercase tracking-tighter font-bold">Ödendi</div>
              </div>
            </Link>

            <Link to="/amount-entry" state={{ type: 'payment' }} className="bg-surface-container-low p-4 rounded-lg flex items-center justify-between group cursor-pointer active:scale-[0.98] transition-all">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-surface-container-highest rounded-full flex items-center justify-center overflow-hidden border border-white/5">
                  <span className="material-symbols-outlined text-primary text-2xl">electric_bolt</span>
                </div>
                <div>
                  <h5 className="font-bold text-sm">Enerjisa Elektrik</h5>
                  <p className="text-xs text-on-surface-variant">Ev Faturası</p>
                </div>
              </div>
              <div className="text-right">
                <div className="font-bold text-sm text-error">452,00 ₺</div>
                <div className="text-[10px] text-error uppercase tracking-tighter font-bold">Son 2 Gün</div>
              </div>
            </Link>
          </div>
        </section>

        <section className="mb-10">
          <div className="relative h-40 rounded-lg overflow-hidden flex items-center px-8 group cursor-pointer">
            <img alt="Banner BG" className="absolute inset-0 w-full h-full object-cover opacity-40 group-hover:scale-105 transition-transform duration-700" src="https://lh3.googleusercontent.com/aida-public/AB6AXuBzCEPEY7x93HYCjbXHugnD1frZ7Kp_rkNuXI02qk6IBtsG4O6d2J_yTFvwI1rNJM-nL0I4z8LY1HL2Us2PpkfzSxS4UOkjLfOGZSQunSTn9to9GJ2mMZwj4FrG6YMCH3V7cGGYgSV-RxPWk0u6_ZBQiUvlt9qd3yhCwWZnmrPZCqubWcc1hUdcPf0djCoblBwY7bzAUJQU7firJr8sC6P4O05UJMtg82LzueRwpSK_FHZvHU3LtIP8GxTSp4iWXuODibE8KAC_uKxl"/>
            <div className="absolute inset-0 bg-gradient-to-r from-background via-background/40 to-transparent"></div>
            <div className="relative z-10 max-w-[60%]">
              <h4 className="text-xl font-extrabold text-white leading-tight mb-2">İstanbulkart yüklemelerinde %10 Cashback!</h4>
              <button className="text-primary text-[10px] uppercase font-bold tracking-widest border-b border-primary/40 pb-1">Hemen Keşfet</button>
            </div>
          </div>
        </section>
      </main>
    </>
  );
}
