import React, { useState, useEffect } from 'react';
import { 
  Heart, 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  CheckCircle2, 
  XCircle,
  X
} from 'lucide-react';
import { collection, onSnapshot, query, orderBy, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { motion, AnimatePresence } from 'framer-motion';

export default function DonationsManagement() {
  const [charities, setCharities] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCharity, setEditingCharity] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: '',
    category: 'education',
    status: 'active'
  });

  useEffect(() => {
    const q = query(collection(db, 'charities'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const charityData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCharities(charityData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredCharities = charities.filter(charity => 
    (charity.name?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false) ||
    (charity.category?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false)
  );

  const handleOpenModal = (charity: any = null) => {
    if (charity) {
      setEditingCharity(charity);
      setFormData({
        name: charity.name || '',
        description: charity.description || '',
        image: charity.image || '',
        category: charity.category || 'education',
        status: charity.status || 'active'
      });
    } else {
      setEditingCharity(null);
      setFormData({
        name: '',
        description: '',
        image: '',
        category: 'education',
        status: 'active'
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCharity) {
        await updateDoc(doc(db, 'charities', editingCharity.id), {
          ...formData,
          updatedAt: serverTimestamp()
        });
      } else {
        await addDoc(collection(db, 'charities'), {
          ...formData,
          totalDonated: 0,
          createdAt: serverTimestamp()
        });
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving charity", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bu kurumu silmek istediğinize emin misiniz?')) {
      try {
        await deleteDoc(doc(db, 'charities', id));
      } catch (error) {
        console.error("Error deleting charity", error);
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
          <h1 className="text-3xl font-bold mb-2">Bağış Kurumları</h1>
          <p className="text-gray-500">Kullanıcıların bağış yapabileceği kurumları yönetin.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-2xl border border-white/5 w-80">
            <Search size={18} className="text-gray-500" />
            <input 
              type="text" 
              placeholder="Kurum veya kategori ara..." 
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
            Yeni Kurum
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredCharities.map((charity) => (
          <motion.div 
            key={charity.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#111111] rounded-[32px] border border-white/5 group hover:border-white/10 transition-all flex flex-col overflow-hidden"
          >
            <div className="h-32 bg-white/5 relative flex items-center justify-center overflow-hidden">
              {charity.image ? (
                <img src={charity.image} alt={charity.name} className="w-full h-full object-cover opacity-50 group-hover:opacity-70 transition-opacity" />
              ) : (
                <Heart size={48} className="text-gray-600" />
              )}
              <div className="absolute top-4 right-4 flex gap-2">
                <button 
                  onClick={() => handleOpenModal(charity)}
                  className="p-2 bg-black/50 backdrop-blur-md text-white rounded-xl hover:bg-black/80 transition-colors"
                >
                  <Edit2 size={14} />
                </button>
                <button 
                  onClick={() => handleDelete(charity.id)}
                  className="p-2 bg-black/50 backdrop-blur-md text-red-400 rounded-xl hover:bg-black/80 transition-colors"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            </div>
            
            <div className="p-6 flex flex-col flex-1">
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xl font-bold line-clamp-1">{charity.name}</h3>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-500 mb-4 block">
                {charity.category === 'education' ? 'Eğitim' : 
                 charity.category === 'health' ? 'Sağlık' : 
                 charity.category === 'environment' ? 'Çevre' : 
                 charity.category === 'animals' ? 'Hayvanlar' : 'Diğer'}
              </span>
              <p className="text-sm text-gray-400 mb-6 flex-1 line-clamp-3">{charity.description}</p>
              
              <div className="bg-white/5 p-4 rounded-2xl mb-6">
                <span className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Toplam Bağış</span>
                <span className="text-lg font-bold text-[#FDFF9D]">{(charity.totalDonated || 0).toLocaleString('tr-TR')} ₺</span>
              </div>

              <div className="flex items-center justify-between pt-4 border-t border-white/5">
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  charity.status === 'active' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                }`}>
                  {charity.status === 'active' ? 'Aktif' : 'Pasif'}
                </span>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charity Modal */}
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
              className="relative bg-[#111111] border border-white/5 w-full max-w-xl rounded-[40px] overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between shrink-0">
                <h2 className="text-2xl font-bold">{editingCharity ? 'Kurumu Düzenle' : 'Yeni Kurum Ekle'}</h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-6 overflow-y-auto custom-scrollbar">
                <form id="charity-form" onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Kurum Adı</label>
                    <input 
                      type="text" 
                      required
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Açıklama</label>
                    <textarea 
                      required
                      rows={4}
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors resize-none"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Görsel URL</label>
                    <input 
                      type="url" 
                      placeholder="https://example.com/logo.png"
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors"
                      value={formData.image}
                      onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Kategori</label>
                      <select 
                        className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors appearance-none font-bold"
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      >
                        <option value="education" className="bg-[#111]">Eğitim</option>
                        <option value="health" className="bg-[#111]">Sağlık</option>
                        <option value="environment" className="bg-[#111]">Çevre</option>
                        <option value="animals" className="bg-[#111]">Hayvanlar</option>
                        <option value="other" className="bg-[#111]">Diğer</option>
                      </select>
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
                  </div>
                </form>
              </div>

              <div className="p-6 border-t border-white/5 shrink-0">
                <button 
                  type="submit"
                  form="charity-form"
                  className="w-full py-4 bg-[#FDFF9D] text-black rounded-2xl font-bold hover:scale-[1.02] active:scale-95 transition-transform"
                >
                  {editingCharity ? 'Değişiklikleri Kaydet' : 'Kurumu Ekle'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
