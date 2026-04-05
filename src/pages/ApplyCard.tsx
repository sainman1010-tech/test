import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';

export default function ApplyCard() {
  const navigate = useNavigate();
  const { userData } = useAuth();
  const [selectedCard, setSelectedCard] = useState<string | null>(null);
  const isVerified = userData?.isVerified === true;

  const cardTypes = [
    { id: 'black', name: 'Papara Black Card', color: 'bg-[#0E0E0E]', text: 'text-white', description: 'Ücretsiz, her yerde geçerli, Cashback kazandıran kart.' },
    { id: 'lite', name: 'Papara Lite Card', color: 'bg-primary', text: 'text-on-primary', description: 'Renkli, hızlı ve kolayca sahip olabileceğin kart.' },
    { id: 'metal', name: 'Papara Metal Card', color: 'bg-surface-container-highest', text: 'text-on-surface', description: 'Paslanmaz çelik, prestijli ve ayrıcalıklı kart.' },
  ];

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">Yeni Kart Al</h1>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto w-full space-y-8">
        <section>
          <h2 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-6 px-2">Kartını Seç</h2>
          <div className="space-y-4">
            {cardTypes.map((card) => (
              <div 
                key={card.id}
                onClick={() => setSelectedCard(card.id)}
                className={`p-6 rounded-3xl border-2 transition-all cursor-pointer relative overflow-hidden ${
                  selectedCard === card.id ? 'border-primary bg-primary/5' : 'border-outline-variant/10 bg-surface-container-low'
                }`}
              >
                <div className="flex gap-6 items-center">
                  <div className={`w-24 h-16 rounded-lg shadow-lg flex-shrink-0 ${card.color} flex items-center justify-center`}>
                    <span className={`text-[8px] font-black uppercase tracking-widest ${card.text}`}>papara</span>
                  </div>
                  <div>
                    <h3 className="font-bold text-base mb-1">{card.name}</h3>
                    <p className="text-xs text-on-surface-variant leading-relaxed">{card.description}</p>
                  </div>
                </div>
                {selectedCard === card.id && (
                  <div className="absolute top-4 right-4 text-primary">
                    <span className="material-symbols-outlined">check_circle</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        <div className="pt-8">
          {!isVerified && (
            <div className="mb-6 p-4 bg-error/10 text-error rounded-2xl border border-error/20 text-center">
              <p className="text-xs font-bold">Kart başvurusu yapabilmek için hesabınızı doğrulamanız gerekmektedir.</p>
            </div>
          )}
          <button 
            disabled={!selectedCard || !isVerified}
            onClick={() => navigate('/transaction-confirm', { state: { type: 'card_apply', title: selectedCard + ' Card Başvurusu' } })}
            className={`w-full py-4 rounded-2xl font-bold text-sm shadow-lg transition-all active:scale-95 ${
              selectedCard && isVerified ? 'bg-primary text-on-primary shadow-primary/20' : 'bg-surface-container-highest text-on-surface-variant opacity-50 cursor-not-allowed'
            }`}
          >
            Başvuruyu Tamamla
          </button>
        </div>
      </main>
    </div>
  );
}
