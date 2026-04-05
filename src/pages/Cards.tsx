import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useEffect, useState } from 'react';
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, updateDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';

interface Card {
  id: string;
  cardNumber: string;
  cardHolderName: string;
  type: string;
  status: string;
}

export default function Cards() {
  const navigate = useNavigate();
  const { user, userData } = useAuth();
  const [cards, setCards] = useState<Card[]>([]);
  const [loading, setLoading] = useState(true);
  const [addingCard, setAddingCard] = useState(false);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'cards'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const fetchedCards: Card[] = [];
      querySnapshot.forEach((doc) => {
        fetchedCards.push({ id: doc.id, ...doc.data() } as Card);
      });
      setCards(fetchedCards);
      setLoading(false);
    }, (error) => {
      console.error('Firestore Error: ', JSON.stringify({
        error: error instanceof Error ? error.message : String(error),
        operationType: 'list',
        path: 'cards'
      }));
      setLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  const handleAddCard = async () => {
    if (!user || !userData) return;
    setAddingCard(true);
    try {
      const cardTypes = ['black', 'lite', 'virtual'];
      const randomType = cardTypes[Math.floor(Math.random() * cardTypes.length)];
      const randomCardNumber = Array.from({ length: 16 }, () => Math.floor(Math.random() * 10)).join('');
      
      await addDoc(collection(db, 'cards'), {
        userId: user.uid,
        cardNumber: randomCardNumber,
        cardHolderName: userData.displayName || 'Papara Kullanıcısı',
        expiryDate: '12/28',
        cvv: '123',
        type: randomType,
        status: 'active',
        createdAt: serverTimestamp()
      });
    } catch (error) {
      console.error('Error adding card:', error);
    } finally {
      setAddingCard(false);
    }
  };

  const toggleCardStatus = async (cardId: string, currentStatus: string) => {
    try {
      const newStatus = currentStatus === 'active' ? 'frozen' : 'active';
      await updateDoc(doc(db, 'cards', cardId), { status: newStatus });
    } catch (error) {
      console.error('Error toggling card status:', error);
    }
  };


  return (
    <>
      <header className="bg-[#0E0E0E] text-[#FDFF9D] font-['Inter'] text-sm font-medium tracking-tight w-full top-0 sticky flex justify-between items-center px-6 py-4 z-50">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-surface-container-high overflow-hidden border border-outline-variant/20 flex items-center justify-center">
            {user?.photoURL ? (
              <img alt="Profile" className="w-full h-full object-cover" src={user.photoURL}/>
            ) : (
              <span className="material-symbols-outlined text-on-surface-variant">person</span>
            )}
          </div>
          <span className="text-[#FDFF9D] font-bold text-xl">Papara</span>
        </div>
        <Link to="/notifications" className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
          <span className="material-symbols-outlined">notifications</span>
        </Link>
      </header>

      <main className="px-6 max-w-md mx-auto pb-32">
        <div className="mt-8 mb-6">
          <h1 className="font-headline text-2xl font-bold tracking-tight">Kartlarım</h1>
          <p className="text-on-surface-variant text-sm mt-1">Kartlarınızı buradan yönetebilirsiniz.</p>
        </div>

        {loading ? (
          <div className="text-center py-8 text-on-surface-variant">Yükleniyor...</div>
        ) : cards.length === 0 ? (
          <div className="text-center py-8 text-on-surface-variant">
            <span className="material-symbols-outlined text-4xl mb-2 opacity-50">credit_card</span>
            <p className="text-sm">Henüz bir kartınız bulunmuyor.</p>
            <button 
              onClick={handleAddCard}
              disabled={addingCard}
              className="mt-4 bg-primary text-on-primary px-6 py-2 rounded-full font-bold text-sm tracking-wide disabled:opacity-50"
            >
              {addingCard ? 'Ekleniyor...' : 'Yeni Kart Ekle'}
            </button>
          </div>
        ) : (
          <div className="flex overflow-x-auto gap-4 no-scrollbar pb-6 -mx-6 px-6 snap-x snap-mandatory">
            {cards.map((card) => (
              <div 
                key={card.id} 
                onClick={() => navigate('/card-detail', { state: { card } })}
                className={`flex-shrink-0 w-[300px] aspect-[1.58/1] ${card.type === 'black' ? 'bg-surface-container-high' : 'bg-surface-container-low border border-white/5'} rounded-lg p-6 relative overflow-hidden snap-center group cursor-pointer hover:scale-[1.02] transition-transform`}
              >
                <div className={`absolute inset-0 ${card.type === 'black' ? 'bg-gradient-to-br from-white/5 to-transparent' : 'bg-gradient-to-tr from-tertiary-container/10 to-transparent'} pointer-events-none`}></div>
                {card.type === 'black' && (
                  <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 blur-[60px] rounded-full translate-x-1/2 -translate-y-1/2"></div>
                )}
                <div className="flex justify-between items-start mb-12">
                  <span className={`${card.type === 'black' ? 'text-[#FDFF9D]' : 'text-secondary/80'} font-bold text-lg italic tracking-widest`}>papara</span>
                  {card.type === 'virtual' ? (
                    <div className="bg-tertiary-container/20 text-tertiary-fixed px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-widest">Sanal</div>
                  ) : (
                    <span className="material-symbols-outlined text-secondary/40 text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>contactless</span>
                  )}
                </div>
                <div className="mt-auto">
                  <div className="flex items-center justify-between mb-1">
                    <div className="flex items-center gap-2">
                      <span className={`w-2 h-2 rounded-full ${card.status === 'active' ? 'bg-primary-dim' : 'bg-error'}`}></span>
                      <span className={`text-[10px] font-bold uppercase tracking-widest ${card.status === 'active' ? 'text-primary-dim' : 'text-error'}`}>
                        {card.status === 'active' ? 'Aktif' : 'Dondurulmuş'}
                      </span>
                    </div>
                    <button 
                      onClick={() => toggleCardStatus(card.id, card.status)}
                      className="text-[10px] font-bold uppercase tracking-widest text-secondary/60 hover:text-secondary transition-colors"
                    >
                      {card.status === 'active' ? 'Dondur' : 'Aktifleştir'}
                    </button>
                  </div>
                  <h3 className="font-headline text-xl font-bold text-secondary">
                    {card.type === 'black' ? 'Papara Black Card' : card.type === 'lite' ? 'Papara Lite Card' : 'Sanal Kart'}
                  </h3>
                  <div className="flex gap-4 mt-2">
                    <span className="text-secondary/60 font-mono tracking-widest text-sm">•••• •••• •••• {card.cardNumber.slice(-4)}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {cards.length > 0 && (
          <div className="flex justify-center gap-1.5 mb-10">
            {cards.map((_, i) => (
              <div key={i} className={`h-1 rounded-full ${i === 0 ? 'w-6 bg-primary' : 'w-1.5 bg-surface-container-highest'}`}></div>
            ))}
          </div>
        )}

        <div className="space-y-3">
          <h2 className="font-label text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant mb-4 px-2">Kart Ayarları</h2>
          
          <div className="space-y-1">
            <div className="bg-surface-container-low hover:bg-surface-container-high transition-colors p-5 rounded-lg flex items-center justify-between group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-secondary group-hover:text-primary transition-colors">
                  <span className="material-symbols-outlined">contactless</span>
                </div>
                <div>
                  <p className="font-medium text-secondary">Temassız Ödeme</p>
                  <p className="text-xs text-on-surface-variant">Mağazalarda dokun ve öde</p>
                </div>
              </div>
              <div className="w-12 h-6 bg-primary-container rounded-full relative p-1 cursor-pointer">
                <div className="w-4 h-4 bg-on-primary-container rounded-full absolute right-1"></div>
              </div>
            </div>

            <div className="bg-surface-container-low hover:bg-surface-container-high transition-colors p-5 rounded-lg flex items-center justify-between group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-secondary group-hover:text-primary transition-colors">
                  <span className="material-symbols-outlined">atm</span>
                </div>
                <div>
                  <p className="font-medium text-secondary">ATM Para Çekme</p>
                  <p className="text-xs text-on-surface-variant">Tüm ATM'lerden nakit çekim</p>
                </div>
              </div>
              <div className="w-12 h-6 bg-primary-container rounded-full relative p-1 cursor-pointer">
                <div className="w-4 h-4 bg-on-primary-container rounded-full absolute right-1"></div>
              </div>
            </div>

            <div className="bg-surface-container-low hover:bg-surface-container-high transition-colors p-5 rounded-lg flex items-center justify-between group">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-secondary group-hover:text-primary transition-colors">
                  <span className="material-symbols-outlined">shopping_cart</span>
                </div>
                <div>
                  <p className="font-medium text-secondary">İnternet Harcamaları</p>
                  <p className="text-xs text-on-surface-variant">E-ticaret sitelerinde kullanım</p>
                </div>
              </div>
              <div className="w-12 h-6 bg-surface-container-highest rounded-full relative p-1 cursor-pointer border border-white/5">
                <div className="w-4 h-4 bg-on-surface-variant rounded-full absolute left-1"></div>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-10 mb-8">
          <button 
            onClick={() => navigate('/apply-card')}
            className="w-full bg-gradient-to-br from-[#FDFF9D] to-[#EFF400] text-[#464700] py-4 rounded-xl font-bold text-base flex items-center justify-center gap-2 active:scale-95 transition-transform"
          >
            <span className="material-symbols-outlined">add_card</span>
            Yeni Kart Başvurusu
          </button>
        </div>
      </main>
    </>
  );
}
