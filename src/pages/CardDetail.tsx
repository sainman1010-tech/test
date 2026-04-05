import { useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';

export default function CardDetail() {
  const navigate = useNavigate();
  const location = useLocation();
  const card = location.state?.card;
  const [showDetails, setShowDetails] = useState(false);
  const [status, setStatus] = useState(card?.status || 'active');

  if (!card) {
    return (
      <div className="bg-surface text-on-surface min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <p>Kart bilgisi bulunamadı.</p>
        <button onClick={() => navigate(-1)} className="mt-4 text-primary font-bold">Geri Dön</button>
      </div>
    );
  }

  const toggleStatus = async () => {
    try {
      const newStatus = status === 'active' ? 'frozen' : 'active';
      await updateDoc(doc(db, 'cards', card.id), { status: newStatus });
      setStatus(newStatus);
    } catch (error) {
      console.error('Error toggling status:', error);
    }
  };

  const formatCardNumber = (num: string) => {
    return num.match(/.{1,4}/g)?.join(' ') || num;
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">Kart Detayı</h1>
          </div>
          <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
            <span className="material-symbols-outlined text-[#FDFF9D]">settings</span>
          </button>
        </div>
      </header>

      <main className="px-6 py-8 max-w-md mx-auto w-full">
        {/* Card Visual */}
        <div className={`aspect-[1.58/1] w-full ${card.type === 'black' ? 'bg-surface-container-high' : 'bg-surface-container-low border border-white/5'} rounded-2xl p-8 relative overflow-hidden mb-10 shadow-2xl group transition-all`}>
          <div className={`absolute inset-0 ${card.type === 'black' ? 'bg-gradient-to-br from-white/5 to-transparent' : 'bg-gradient-to-tr from-tertiary-container/10 to-transparent'}`}></div>
          
          <div className="relative z-10 flex flex-col h-full justify-between">
            <div className="flex justify-between items-start">
              <span className={`${card.type === 'black' ? 'text-[#FDFF9D]' : 'text-secondary/80'} font-bold text-2xl italic tracking-widest`}>papara</span>
              <span className="material-symbols-outlined text-secondary/40 text-4xl" style={{ fontVariationSettings: "'FILL' 1" }}>contactless</span>
            </div>

            <div>
              <div className="mb-6">
                <p className="text-secondary/40 text-[10px] uppercase font-bold tracking-widest mb-1">Kart Numarası</p>
                <p className="text-secondary font-mono text-xl tracking-[0.2em]">
                  {showDetails ? formatCardNumber(card.cardNumber) : `•••• •••• •••• ${card.cardNumber.slice(-4)}`}
                </p>
              </div>

              <div className="flex justify-between items-end">
                <div>
                  <p className="text-secondary/40 text-[10px] uppercase font-bold tracking-widest mb-1">Kart Sahibi</p>
                  <p className="text-secondary font-bold text-sm uppercase tracking-tight">{card.cardHolderName}</p>
                </div>
                <div className="flex gap-6">
                  <div>
                    <p className="text-secondary/40 text-[10px] uppercase font-bold tracking-widest mb-1">Son Kullanma</p>
                    <p className="text-secondary font-bold text-sm">{showDetails ? card.expiryDate : '••/••'}</p>
                  </div>
                  <div>
                    <p className="text-secondary/40 text-[10px] uppercase font-bold tracking-widest mb-1">CVV</p>
                    <p className="text-secondary font-bold text-sm">{showDetails ? card.cvv : '•••'}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <button 
          onClick={() => setShowDetails(!showDetails)}
          className="w-full bg-surface-container-high py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-3 hover:bg-surface-container-highest transition-colors active:scale-95 mb-8"
        >
          <span className="material-symbols-outlined text-primary">{showDetails ? 'visibility_off' : 'visibility'}</span>
          {showDetails ? 'Bilgileri Gizle' : 'Kart Bilgilerini Göster'}
        </button>

        <div className="space-y-4">
          <h2 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase px-2">Kart Kontrolleri</h2>
          
          <div className="bg-surface-container-low rounded-2xl overflow-hidden border border-outline-variant/10">
            <div className="p-5 border-b border-outline-variant/10 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center ${status === 'active' ? 'bg-primary/10 text-primary' : 'bg-error/10 text-error'}`}>
                  <span className="material-symbols-outlined">{status === 'active' ? 'check_circle' : 'block'}</span>
                </div>
                <div>
                  <p className="font-bold text-sm">Kart Durumu</p>
                  <p className="text-xs text-on-surface-variant">{status === 'active' ? 'Kartın kullanıma açık' : 'Kartın kullanıma kapalı'}</p>
                </div>
              </div>
              <button 
                onClick={toggleStatus}
                className={`px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest transition-all ${status === 'active' ? 'bg-error/10 text-error' : 'bg-primary/10 text-primary'}`}
              >
                {status === 'active' ? 'Dondur' : 'Aktifleştir'}
              </button>
            </div>

            <div className="p-5 border-b border-outline-variant/10 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-on-surface-variant">
                  <span className="material-symbols-outlined">payments</span>
                </div>
                <div>
                  <p className="font-bold text-sm">Aylık Limit</p>
                  <p className="text-xs text-on-surface-variant">Kalan limit: 45.250,00 ₺</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
            </div>

            <div className="p-5 border-b border-outline-variant/10 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-on-surface-variant">
                  <span className="material-symbols-outlined">password</span>
                </div>
                <div>
                  <p className="font-bold text-sm">Kart Şifresi</p>
                  <p className="text-xs text-on-surface-variant">Şifreni değiştir veya yenile</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
            </div>

            <div className="p-5 border-b border-outline-variant/10 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-on-surface-variant">
                  <span className="material-symbols-outlined">language</span>
                </div>
                <div>
                  <p className="font-bold text-sm">İnternet Harcamaları</p>
                  <p className="text-xs text-on-surface-variant">Açık</p>
                </div>
              </div>
              <div className="w-10 h-6 bg-primary rounded-full relative">
                <div className="absolute right-1 top-1 w-4 h-4 bg-on-primary rounded-full"></div>
              </div>
            </div>

            <div className="p-5 flex justify-between items-center">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-on-surface-variant">
                  <span className="material-symbols-outlined">public</span>
                </div>
                <div>
                  <p className="font-bold text-sm">Yurt Dışı Harcamaları</p>
                  <p className="text-xs text-on-surface-variant">Kapalı</p>
                </div>
              </div>
              <div className="w-10 h-6 bg-surface-container-highest rounded-full relative">
                <div className="absolute left-1 top-1 w-4 h-4 bg-on-surface-variant rounded-full"></div>
              </div>
            </div>
          </div>

          <button className="w-full py-4 rounded-xl font-bold text-error border border-error/20 hover:bg-error/10 transition-colors active:scale-95 mt-4">
            Kartı İptal Et
          </button>
        </div>
      </main>
    </div>
  );
}
