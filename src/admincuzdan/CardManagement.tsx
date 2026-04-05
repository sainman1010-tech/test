import React, { useState, useEffect } from 'react';
import { 
  CreditCard, 
  Search, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  ShieldCheck,
  ChevronRight,
  X,
  Lock,
  Unlock
} from 'lucide-react';
import { collection, onSnapshot, query, orderBy, doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { motion, AnimatePresence } from 'framer-motion';

export default function CardManagement() {
  const [cards, setCards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCard, setSelectedCard] = useState<any>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'cards'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const cardData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCards(cardData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredCards = cards.filter(card => 
    (card.cardHolderName?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false) ||
    (card.cardNumber?.includes(searchTerm) || false) ||
    (card.userId?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false)
  );

  const handleToggleStatus = async (card: any) => {
    try {
      const cardRef = doc(db, 'cards', card.id);
      const newStatus = card.status === 'active' ? 'frozen' : 'active';
      await updateDoc(cardRef, { status: newStatus });
      setIsDetailModalOpen(false);
    } catch (error) {
      console.error("Error updating card status", error);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-4 border-[#FDFF9D] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Kart Yönetimi</h1>
          <p className="text-gray-500">Kullanıcıların fiziksel ve sanal kartlarını yönetin.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-2xl border border-white/5 w-80">
            <Search size={18} className="text-gray-500" />
            <input 
              type="text" 
              placeholder="Kart Sahibi, Kart No veya Kullanıcı ID..." 
              className="bg-transparent border-none outline-none text-sm w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-colors">
            <Filter size={20} />
          </button>
        </div>
      </div>

      <div className="bg-[#111111] rounded-3xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-500 text-xs font-bold uppercase tracking-wider border-b border-white/5">
                <th className="px-6 py-4">Kart Sahibi</th>
                <th className="px-6 py-4">Kart Numarası</th>
                <th className="px-6 py-4">Tür</th>
                <th className="px-6 py-4">Durum</th>
                <th className="px-6 py-4">Oluşturulma</th>
                <th className="px-6 py-4 text-right">Detay</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredCards.map((card) => (
                <tr key={card.id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FDFF9D] to-[#E2E48C] flex items-center justify-center text-black font-bold">
                        <CreditCard size={18} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold">{card.cardHolderName}</span>
                        <span className="text-xs text-gray-500">ID: {card.userId?.slice(0, 8)}...</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-sm text-gray-400">
                    **** **** **** {card.cardNumber?.slice(-4) || '0000'}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      card.type === 'black' ? 'bg-gray-800 text-white border border-gray-700' : 
                      card.type === 'lite' ? 'bg-gray-200 text-black' : 
                      'bg-purple-500/10 text-purple-400'
                    }`}>
                      {card.type}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {card.status === 'active' ? (
                        <span className="flex items-center gap-1.5 text-xs font-bold text-green-400 bg-green-400/10 px-3 py-1 rounded-full uppercase">
                          <CheckCircle2 size={12} /> Aktif
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-xs font-bold text-red-400 bg-red-400/10 px-3 py-1 rounded-full uppercase">
                          <Lock size={12} /> Dondurulmuş
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-500">
                    {card.createdAt?.toDate?.()?.toLocaleDateString('tr-TR') || 'Bilinmiyor'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => { setSelectedCard(card); setIsDetailModalOpen(true); }}
                      className="p-2 hover:bg-white/10 rounded-xl transition-colors text-gray-400 hover:text-white"
                    >
                      <ChevronRight size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Detail Modal */}
      <AnimatePresence>
        {isDetailModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsDetailModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-[#111111] border border-white/5 w-full max-w-lg rounded-[40px] overflow-hidden"
            >
              <div className="p-8 border-b border-white/5 flex items-center justify-between">
                <h2 className="text-2xl font-bold">Kart Detayı</h2>
                <button 
                  onClick={() => setIsDetailModalOpen(false)}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-8 space-y-6">
                {/* Visual Card Representation */}
                <div className={`w-full h-48 rounded-2xl p-6 flex flex-col justify-between relative overflow-hidden ${
                  selectedCard?.type === 'black' ? 'bg-gradient-to-br from-gray-900 to-black border border-gray-800' :
                  selectedCard?.type === 'lite' ? 'bg-gradient-to-br from-gray-200 to-gray-400 text-black' :
                  'bg-gradient-to-br from-purple-900 to-purple-600'
                }`}>
                  <div className="flex justify-between items-center z-10">
                    <span className={`font-bold text-lg tracking-widest ${selectedCard?.type === 'lite' ? 'text-black' : 'text-white'}`}>Papara</span>
                    <span className={`text-xs font-bold uppercase ${selectedCard?.type === 'lite' ? 'text-gray-800' : 'text-gray-300'}`}>{selectedCard?.type}</span>
                  </div>
                  <div className="z-10">
                    <div className={`text-xl font-mono tracking-[0.2em] mb-2 ${selectedCard?.type === 'lite' ? 'text-black' : 'text-white'}`}>
                      {selectedCard?.cardNumber?.match(/.{1,4}/g)?.join(' ') || '**** **** **** ****'}
                    </div>
                    <div className="flex justify-between items-end">
                      <div className="flex flex-col">
                        <span className={`text-[10px] uppercase ${selectedCard?.type === 'lite' ? 'text-gray-600' : 'text-gray-400'}`}>Kart Sahibi</span>
                        <span className={`font-bold ${selectedCard?.type === 'lite' ? 'text-black' : 'text-white'}`}>{selectedCard?.cardHolderName}</span>
                      </div>
                      <div className="flex flex-col">
                        <span className={`text-[10px] uppercase ${selectedCard?.type === 'lite' ? 'text-gray-600' : 'text-gray-400'}`}>SKT</span>
                        <span className={`font-bold ${selectedCard?.type === 'lite' ? 'text-black' : 'text-white'}`}>{selectedCard?.expiryDate}</span>
                      </div>
                    </div>
                  </div>
                  {/* Decorative elements */}
                  <div className="absolute -right-10 -top-10 w-40 h-40 bg-white/5 rounded-full blur-2xl"></div>
                  <div className="absolute -left-10 -bottom-10 w-40 h-40 bg-black/10 rounded-full blur-2xl"></div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                    <span className="text-xs text-gray-500 block mb-1">Kullanıcı ID</span>
                    <span className="text-sm font-mono truncate block">{selectedCard?.userId}</span>
                  </div>
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                    <span className="text-xs text-gray-500 block mb-1">Durum</span>
                    <span className={`text-sm font-bold uppercase ${
                      selectedCard?.status === 'active' ? 'text-green-400' : 'text-red-400'
                    }`}>{selectedCard?.status === 'active' ? 'Aktif' : 'Dondurulmuş'}</span>
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <button 
                    onClick={() => handleToggleStatus(selectedCard)}
                    className={`flex-1 py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all ${
                      selectedCard?.status === 'active' 
                        ? 'bg-red-500/10 text-red-500 hover:bg-red-500/20' 
                        : 'bg-green-500/10 text-green-500 hover:bg-green-500/20'
                    }`}
                  >
                    {selectedCard?.status === 'active' ? (
                      <><Lock size={18} /> Kartı Dondur</>
                    ) : (
                      <><Unlock size={18} /> Kilidi Aç</>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
