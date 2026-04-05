import React, { useState, useEffect } from 'react';
import { 
  Briefcase, 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  CheckCircle2, 
  XCircle,
  X,
  Smartphone,
  CreditCard,
  Tv,
  Wifi,
  Zap,
  Droplets,
  Flame,
  Gamepad2,
  ShoppingBag,
  Film,
  Utensils,
  Heart,
  Car,
  Plane,
  Dog,
  ShieldCheck,
  Bus
} from 'lucide-react';
import { collection, onSnapshot, query, orderBy, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { motion, AnimatePresence } from 'framer-motion';
import { logAdminAction } from '../utils/adminLogger';

type ServiceType = 'billers' | 'insurance' | 'giftcards' | 'subscriptions' | 'istanbulkart';

export default function ServiceManagement() {
  const [activeTab, setActiveTab] = useState<ServiceType>('billers');
  const [items, setItems] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  
  const [formData, setFormData] = useState<any>({
    name: '',
    category: '',
    icon: '',
    price: '',
    description: '',
    status: 'active',
    brand: '',
    imageUrl: ''
  });

  useEffect(() => {
    setLoading(true);
    const collectionName = activeTab === 'billers' ? 'system_billers' : 
                          activeTab === 'insurance' ? 'system_insurance' :
                          activeTab === 'giftcards' ? 'system_giftcards' :
                          activeTab === 'subscriptions' ? 'system_subscriptions' :
                          'system_istanbulkart';

    const q = query(collection(db, collectionName), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setItems(data);
      setLoading(false);
    }, (error) => {
      console.error(`Error fetching ${activeTab}:`, error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [activeTab]);

  const filteredItems = items.filter(item => 
    (item.name?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false) ||
    (item.category?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false)
  );

  const handleOpenModal = (item: any = null) => {
    if (item) {
      setEditingItem(item);
      setFormData({
        name: item.name || '',
        category: item.category || '',
        icon: item.icon || '',
        price: item.price || '',
        description: item.description || '',
        status: item.status || 'active',
        brand: item.brand || '',
        imageUrl: item.imageUrl || ''
      });
    } else {
      setEditingItem(null);
      setFormData({
        name: '',
        category: '',
        icon: '',
        price: '',
        description: '',
        status: 'active',
        brand: '',
        imageUrl: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const collectionName = activeTab === 'billers' ? 'system_billers' : 
                          activeTab === 'insurance' ? 'system_insurance' :
                          activeTab === 'giftcards' ? 'system_giftcards' :
                          activeTab === 'subscriptions' ? 'system_subscriptions' :
                          'system_istanbulkart';

    try {
      if (editingItem) {
        await updateDoc(doc(db, collectionName, editingItem.id), {
          ...formData,
          updatedAt: serverTimestamp()
        });
        await logAdminAction(
          `update_${activeTab}`,
          `${activeTab} öğesi güncellendi: ${formData.name}`,
          'service'
        );
      } else {
        await addDoc(collection(db, collectionName), {
          ...formData,
          createdAt: serverTimestamp()
        });
        await logAdminAction(
          `add_${activeTab}`,
          `Yeni ${activeTab} öğesi eklendi: ${formData.name}`,
          'service'
        );
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving item", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bu öğeyi silmek istediğinize emin misiniz?')) {
      const collectionName = activeTab === 'billers' ? 'system_billers' : 
                            activeTab === 'insurance' ? 'system_insurance' :
                            activeTab === 'giftcards' ? 'system_giftcards' :
                            activeTab === 'subscriptions' ? 'system_subscriptions' :
                            'system_istanbulkart';
      try {
        await deleteDoc(doc(db, collectionName, id));
        await logAdminAction(
          `delete_${activeTab}`,
          `${activeTab} öğesi silindi (ID: ${id})`,
          'service'
        );
      } catch (error) {
        console.error("Error deleting item", error);
      }
    }
  };

  const tabs = [
    { id: 'billers', label: 'Faturalar', icon: Briefcase },
    { id: 'insurance', label: 'Sigorta', icon: ShieldCheck },
    { id: 'giftcards', label: 'Hediye Kartları', icon: ShoppingBag },
    { id: 'subscriptions', label: 'Abonelikler', icon: Tv },
    { id: 'istanbulkart', label: 'İstanbulkart', icon: Bus },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Hizmet Yönetimi</h1>
          <p className="text-gray-500">Uygulama içerisindeki dinamik hizmet listelerini yönetin.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-2xl border border-white/5 w-80">
            <Search size={18} className="text-gray-500" />
            <input 
              type="text" 
              placeholder="Ara..." 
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
            Yeni Ekle
          </button>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 p-1 bg-white/5 rounded-2xl border border-white/5 w-fit">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as ServiceType)}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-bold text-sm transition-all ${
              activeTab === tab.id 
                ? 'bg-[#FDFF9D] text-black' 
                : 'text-gray-500 hover:text-white hover:bg-white/5'
            }`}
          >
            <tab.icon size={18} />
            {tab.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-20">
          <div className="w-8 h-8 border-4 border-[#FDFF9D] border-t-transparent rounded-full animate-spin"></div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <motion.div 
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-[#111111] p-6 rounded-[32px] border border-white/5 group hover:border-white/10 transition-all flex flex-col"
            >
              <div className="flex items-start justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-[#FDFF9D] border border-white/10">
                  {item.imageUrl ? (
                    <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover rounded-2xl" />
                  ) : (
                    <Briefcase size={24} />
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <button 
                    onClick={() => handleOpenModal(item)}
                    className="p-2 text-gray-500 hover:text-white transition-colors"
                  >
                    <Edit2 size={16} />
                  </button>
                  <button 
                    onClick={() => handleDelete(item.id)}
                    className="p-2 text-gray-500 hover:text-red-400 transition-colors"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
              
              <h3 className="text-xl font-bold mb-1">{item.name}</h3>
              <p className="text-xs text-gray-500 mb-4">{item.category}</p>
              
              {item.description && (
                <p className="text-sm text-gray-400 line-clamp-2 mb-4 flex-1">{item.description}</p>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-white/5 mt-auto">
                <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                  item.status === 'active' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                }`}>
                  {item.status === 'active' ? 'Aktif' : 'Pasif'}
                </span>
                {item.price && <span className="text-sm font-bold text-[#FDFF9D]">{item.price}</span>}
              </div>
            </motion.div>
          ))}
          
          {filteredItems.length === 0 && (
            <div className="col-span-full py-20 text-center text-gray-500">
              Bu kategoride henüz bir hizmet bulunmuyor.
            </div>
          )}
        </div>
      )}

      {/* Modal */}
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
                <h2 className="text-2xl font-bold">{editingItem ? 'Düzenle' : 'Yeni Ekle'}</h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-6 overflow-y-auto custom-scrollbar">
                <form id="service-form" onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Adı</label>
                    <input 
                      type="text" 
                      required
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Kategori</label>
                      <input 
                        type="text" 
                        required
                        className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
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
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Görsel URL (Opsiyonel)</label>
                    <input 
                      type="text" 
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors"
                      value={formData.imageUrl}
                      onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
                    />
                  </div>

                  {activeTab === 'insurance' && (
                    <>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Fiyat Bilgisi</label>
                        <input 
                          type="text" 
                          placeholder="Örn: 49,90 ₺/ay"
                          className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                          value={formData.price}
                          onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                        />
                      </div>
                      <div className="space-y-2">
                        <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Açıklama</label>
                        <textarea 
                          rows={3}
                          className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors resize-none"
                          value={formData.description}
                          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                        />
                      </div>
                    </>
                  )}

                  {activeTab === 'giftcards' && (
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Marka</label>
                      <input 
                        type="text" 
                        className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                        value={formData.brand}
                        onChange={(e) => setFormData({ ...formData, brand: e.target.value })}
                      />
                    </div>
                  )}

                  {activeTab === 'subscriptions' && (
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Fiyat</label>
                      <input 
                        type="text" 
                        className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                        value={formData.price}
                        onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      />
                    </div>
                  )}
                </form>
              </div>

              <div className="p-6 border-t border-white/5 shrink-0">
                <button 
                  type="submit"
                  form="service-form"
                  className="w-full py-4 bg-[#FDFF9D] text-black rounded-2xl font-bold hover:scale-[1.02] active:scale-95 transition-transform"
                >
                  {editingItem ? 'Değişiklikleri Kaydet' : 'Ekle'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
