import React, { useState, useEffect } from 'react';
import { 
  Gift, 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  CheckCircle2, 
  XCircle,
  Percent,
  Tag,
  X
} from 'lucide-react';
import { collection, onSnapshot, query, orderBy, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { motion, AnimatePresence } from 'framer-motion';

export default function CampaignManagement() {
  const [campaigns, setCampaigns] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCampaign, setEditingCampaign] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    cashbackPercentage: 0,
    maxCashback: 0,
    category: 'shopping',
    status: 'active',
    endDate: ''
  });

  useEffect(() => {
    const q = query(collection(db, 'campaigns'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const campaignData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setCampaigns(campaignData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredCampaigns = campaigns.filter(campaign => 
    (campaign.title?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false) ||
    (campaign.category?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false)
  );

  const handleOpenModal = (campaign: any = null) => {
    if (campaign) {
      setEditingCampaign(campaign);
      setFormData({
        title: campaign.title || '',
        description: campaign.description || '',
        cashbackPercentage: campaign.cashbackPercentage || 0,
        maxCashback: campaign.maxCashback || 0,
        category: campaign.category || 'shopping',
        status: campaign.status || 'active',
        endDate: campaign.endDate || ''
      });
    } else {
      setEditingCampaign(null);
      setFormData({
        title: '',
        description: '',
        cashbackPercentage: 0,
        maxCashback: 0,
        category: 'shopping',
        status: 'active',
        endDate: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingCampaign) {
        await updateDoc(doc(db, 'campaigns', editingCampaign.id), {
          ...formData,
          updatedAt: serverTimestamp()
        });
      } else {
        await addDoc(collection(db, 'campaigns'), {
          ...formData,
          createdAt: serverTimestamp()
        });
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving campaign", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bu kampanyayı silmek istediğinize emin misiniz?')) {
      try {
        await deleteDoc(doc(db, 'campaigns', id));
      } catch (error) {
        console.error("Error deleting campaign", error);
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
          <h1 className="text-3xl font-bold mb-2">Kampanya Yönetimi</h1>
          <p className="text-gray-500">Cashback ve diğer kampanyaları oluşturun ve yönetin.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-2xl border border-white/5 w-80">
            <Search size={18} className="text-gray-500" />
            <input 
              type="text" 
              placeholder="Kampanya ara..." 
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
            Yeni Kampanya
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCampaigns.map((campaign) => (
          <motion.div 
            key={campaign.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#111111] p-6 rounded-[32px] border border-white/5 group hover:border-white/10 transition-all flex flex-col"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="w-12 h-12 rounded-2xl bg-[#FDFF9D] flex items-center justify-center text-black">
                <Gift size={24} />
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleOpenModal(campaign)}
                  className="p-2 text-gray-500 hover:text-white transition-colors"
                >
                  <Edit2 size={16} />
                </button>
                <button 
                  onClick={() => handleDelete(campaign.id)}
                  className="p-2 text-gray-500 hover:text-red-400 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            
            <h3 className="text-xl font-bold mb-2">{campaign.title}</h3>
            <p className="text-sm text-gray-400 line-clamp-2 mb-6 flex-1">{campaign.description}</p>
            
            <div className="grid grid-cols-2 gap-4 mb-6">
              <div className="bg-white/5 p-3 rounded-2xl">
                <span className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Cashback</span>
                <span className="text-lg font-bold text-[#FDFF9D]">%{campaign.cashbackPercentage}</span>
              </div>
              <div className="bg-white/5 p-3 rounded-2xl">
                <span className="text-[10px] text-gray-500 uppercase font-bold block mb-1">Max İade</span>
                <span className="text-lg font-bold">{campaign.maxCashback} ₺</span>
              </div>
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/5">
              <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                campaign.status === 'active' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
              }`}>
                {campaign.status === 'active' ? 'Aktif' : 'Pasif'}
              </span>
              <span className="text-xs text-gray-500 font-medium">Bitiş: {campaign.endDate || 'Süresiz'}</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Campaign Modal */}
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
                <h2 className="text-2xl font-bold">{editingCampaign ? 'Kampanyayı Düzenle' : 'Yeni Kampanya'}</h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-6 overflow-y-auto custom-scrollbar">
                <form id="campaign-form" onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Kampanya Başlığı</label>
                    <input 
                      type="text" 
                      required
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Açıklama</label>
                    <textarea 
                      required
                      rows={3}
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors resize-none"
                      value={formData.description}
                      onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Cashback Oranı (%)</label>
                      <div className="relative">
                        <Percent className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                        <input 
                          type="number" 
                          required
                          min="0"
                          max="100"
                          className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                          value={formData.cashbackPercentage}
                          onChange={(e) => setFormData({ ...formData, cashbackPercentage: Number(e.target.value) })}
                        />
                      </div>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Max İade Tutarı (₺)</label>
                      <input 
                        type="number" 
                        required
                        min="0"
                        className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                        value={formData.maxCashback}
                        onChange={(e) => setFormData({ ...formData, maxCashback: Number(e.target.value) })}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Kategori</label>
                      <select 
                        className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors appearance-none"
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      >
                        <option value="shopping" className="bg-[#111]">Alışveriş</option>
                        <option value="food" className="bg-[#111]">Yemek</option>
                        <option value="entertainment" className="bg-[#111]">Eğlence</option>
                        <option value="travel" className="bg-[#111]">Seyahat</option>
                        <option value="other" className="bg-[#111]">Diğer</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Durum</label>
                      <select 
                        className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors appearance-none"
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      >
                        <option value="active" className="bg-[#111]">Aktif</option>
                        <option value="inactive" className="bg-[#111]">Pasif</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Bitiş Tarihi (Opsiyonel)</label>
                    <input 
                      type="date" 
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors"
                      value={formData.endDate}
                      onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    />
                  </div>
                </form>
              </div>

              <div className="p-6 border-t border-white/5 shrink-0">
                <button 
                  type="submit"
                  form="campaign-form"
                  className="w-full py-4 bg-[#FDFF9D] text-black rounded-2xl font-bold hover:scale-[1.02] active:scale-95 transition-transform"
                >
                  {editingCampaign ? 'Değişiklikleri Kaydet' : 'Kampanyayı Oluştur'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
