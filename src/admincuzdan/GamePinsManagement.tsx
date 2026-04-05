import React, { useState, useEffect } from 'react';
import { 
  Gamepad2, 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  CheckCircle2, 
  XCircle,
  X,
  Tag
} from 'lucide-react';
import { collection, onSnapshot, query, orderBy, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { motion, AnimatePresence } from 'framer-motion';

export default function GamePinsManagement() {
  const [games, setGames] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingGame, setEditingGame] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    publisher: '',
    image: '',
    status: 'active',
    pins: [] as { amount: number, price: number, code?: string }[]
  });

  useEffect(() => {
    const q = query(collection(db, 'game_pins'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const gameData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setGames(gameData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredGames = games.filter(game => 
    (game.name?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false) ||
    (game.publisher?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false)
  );

  const handleOpenModal = (game: any = null) => {
    if (game) {
      setEditingGame(game);
      setFormData({
        name: game.name || '',
        publisher: game.publisher || '',
        image: game.image || '',
        status: game.status || 'active',
        pins: game.pins || []
      });
    } else {
      setEditingGame(null);
      setFormData({
        name: '',
        publisher: '',
        image: '',
        status: 'active',
        pins: []
      });
    }
    setIsModalOpen(true);
  };

  const handleAddPin = () => {
    setFormData({
      ...formData,
      pins: [...formData.pins, { amount: 0, price: 0, code: '' }]
    });
  };

  const handleRemovePin = (index: number) => {
    const newPins = [...formData.pins];
    newPins.splice(index, 1);
    setFormData({ ...formData, pins: newPins });
  };

  const handlePinChange = (index: number, field: 'amount' | 'price' | 'code', value: any) => {
    const newPins = [...formData.pins];
    const pin = { ...newPins[index] };
    if (field === 'amount' || field === 'price') {
      pin[field] = Number(value);
    } else {
      pin[field] = value;
    }
    newPins[index] = pin;
    setFormData({ ...formData, pins: newPins });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingGame) {
        await updateDoc(doc(db, 'game_pins', editingGame.id), {
          ...formData,
          updatedAt: serverTimestamp()
        });
      } else {
        await addDoc(collection(db, 'game_pins'), {
          ...formData,
          createdAt: serverTimestamp()
        });
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving game", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bu oyunu ve tüm pinlerini silmek istediğinize emin misiniz?')) {
      try {
        await deleteDoc(doc(db, 'game_pins', id));
      } catch (error) {
        console.error("Error deleting game", error);
      }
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
          <h1 className="text-3xl font-bold mb-2">Oyun Pinleri</h1>
          <p className="text-gray-500">Kullanıcıların satın alabileceği oyun e-pinlerini yönetin.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-2xl border border-white/5 w-80">
            <Search size={18} className="text-gray-500" />
            <input 
              type="text" 
              placeholder="Oyun veya yayıncı ara..." 
              className="bg-transparent border-none outline-none text-sm w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button 
            onClick={() => handleOpenModal()}
            className="px-4 py-2 bg-[#FDFF9D] text-black rounded-2xl font-bold flex items-center gap-2 hover:scale-[1.02] transition-transform"
          >
            <Plus size={18} />
            Yeni Oyun Ekle
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredGames.map((game) => (
          <motion.div 
            key={game.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#111111] rounded-[32px] border border-white/5 group hover:border-white/10 transition-all flex flex-col overflow-hidden"
          >
            <div className="h-32 bg-white/5 relative flex items-center justify-center overflow-hidden">
              {game.image ? (
                <img src={game.image} alt={game.name} className="w-full h-full object-cover opacity-50 group-hover:opacity-70 transition-opacity" />
              ) : (
                <Gamepad2 size={48} className="text-gray-600" />
              )}
              <div className="absolute top-4 right-4 flex gap-2">
                <button 
                  onClick={() => handleOpenModal(game)}
                  className="p-2 bg-black/50 backdrop-blur-md text-white rounded-xl hover:bg-black/80 transition-colors"
                >
                  <Edit2 size={14} />
                </button>
                <button 
                  onClick={() => handleDelete(game.id)}
                  className="p-2 bg-black/50 backdrop-blur-md text-red-400 rounded-xl hover:bg-black/80 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            
            <div className="p-6 flex flex-col flex-1">
              <h3 className="text-xl font-bold mb-1">{game.name}</h3>
              <p className="text-sm text-gray-400 mb-4">{game.publisher}</p>
              
              <div className="space-y-2 mb-6 flex-1">
                <span className="text-xs font-bold text-gray-500 uppercase tracking-wider block mb-2">Pin Seçenekleri ({game.pins?.length || 0})</span>
                <div className="flex flex-wrap gap-2">
                  {game.pins?.slice(0, 3).map((pin: any, idx: number) => (
                    <span key={idx} className="px-2 py-1 bg-white/5 rounded-lg text-xs font-medium border border-white/5">
                      {pin.amount} {game.name.includes('Valorant') ? 'VP' : game.name.includes('LoL') ? 'RP' : 'Birim'} - {pin.price} ₺
                    </span>
                  ))}
                  {(game.pins?.length || 0) > 3 && (
                    <span className="px-2 py-1 bg-white/5 rounded-lg text-xs font-medium border border-white/5 text-gray-400">
                      +{game.pins.length - 3} daha
                    </span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-white/5">
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  game.status === 'active' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                }`}>
                  {game.status === 'active' ? 'Aktif' : 'Pasif'}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Game Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-[#111111] border border-white/5 w-full max-w-2xl rounded-[40px] overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between shrink-0">
                <h2 className="text-2xl font-bold">{editingGame ? 'Oyunu Düzenle' : 'Yeni Oyun Ekle'}</h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-6 overflow-y-auto custom-scrollbar">
                <form id="game-form" onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Oyun Adı</label>
                      <input 
                        type="text" 
                        required
                        className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Yayıncı</label>
                      <input 
                        type="text" 
                        required
                        className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                        value={formData.publisher}
                        onChange={(e) => setFormData({ ...formData, publisher: e.target.value })}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Görsel URL</label>
                    <input 
                      type="url" 
                      placeholder="https://example.com/image.jpg"
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors"
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Durum</label>
                    <select 
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors appearance-none font-bold"
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      <option value="active" className="bg-[#111]">Aktif</option>
                      <option value="inactive" className="bg-[#111]">Pasif</option>
                    </select>
                  </div>

                  <div className="pt-6 border-t border-white/5">
                    <div className="flex items-center justify-between mb-4">
                      <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Pin Seçenekleri</label>
                      <button 
                        type="button"
                        onClick={handleAddPin}
                        className="px-3 py-1.5 bg-white/5 hover:bg-white/10 rounded-xl text-xs font-bold flex items-center gap-1 transition-colors"
                      >
                        <Plus size={14} /> Seçenek Ekle
                      </button>
                    </div>

                    <div className="space-y-3">
                      {formData.pins.map((pin, index) => (
                        <div key={index} className="flex flex-col gap-3 bg-white/5 p-4 rounded-2xl border border-white/5">
                          <div className="flex items-center gap-3">
                            <div className="flex-1">
                              <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1 ml-2">Miktar (Oyun İçi Birim)</label>
                              <input 
                                type="number" 
                                required
                                className="w-full bg-[#111] border border-white/5 rounded-xl py-2 px-4 outline-none focus:border-[#FDFF9D] transition-colors text-sm"
                                value={pin.amount}
                                onChange={(e) => handlePinChange(index, 'amount', Number(e.target.value))}
                              />
                            </div>
                            <div className="flex-1">
                              <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1 ml-2">Fiyat (₺)</label>
                              <input 
                                type="number" 
                                required
                                step="0.01"
                                className="w-full bg-[#111] border border-white/5 rounded-xl py-2 px-4 outline-none focus:border-[#FDFF9D] transition-colors text-sm"
                                value={pin.price}
                                onChange={(e) => handlePinChange(index, 'price', Number(e.target.value))}
                              />
                            </div>
                            <button 
                              type="button"
                              onClick={() => handleRemovePin(index)}
                              className="p-3 bg-red-500/10 text-red-400 hover:bg-red-500/20 rounded-xl transition-colors mt-5"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                          <div className="flex-1">
                            <label className="text-[10px] text-gray-500 uppercase font-bold block mb-1 ml-2">Oyun Pini / Kod (Kullanıcıya gösterilecek)</label>
                            <input 
                              type="text" 
                              required
                              placeholder="Örn: ABCD-1234-EFGH"
                              className="w-full bg-[#111] border border-white/5 rounded-xl py-2 px-4 outline-none focus:border-[#FDFF9D] transition-colors text-sm font-mono"
                              value={pin.code || ''}
                              onChange={(e) => handlePinChange(index, 'code', e.target.value)}
                            />
                          </div>
                        </div>
                      ))}
                      {formData.pins.length === 0 && (
                        <div className="text-center p-6 text-sm text-gray-500 border border-dashed border-white/10 rounded-2xl">
                          Henüz pin seçeneği eklenmedi.
                        </div>
                      )}
                    </div>
                  </div>
                </form>
              </div>

              <div className="p-6 border-t border-white/5 shrink-0">
                <button 
                  type="submit"
                  form="game-form"
                  className="w-full py-4 bg-[#FDFF9D] text-black rounded-2xl font-bold hover:scale-[1.02] active:scale-95 transition-transform"
                >
                  {editingGame ? 'Değişiklikleri Kaydet' : 'Oyunu Ekle'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
