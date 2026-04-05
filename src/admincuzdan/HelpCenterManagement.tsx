import React, { useState, useEffect } from 'react';
import { 
  HelpCircle, 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  CheckCircle2, 
  XCircle,
  X,
  ChevronRight,
  Eye,
  FileText,
  Layout
} from 'lucide-react';
import { collection, onSnapshot, query, orderBy, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { motion, AnimatePresence } from 'framer-motion';
import { logAdminAction } from '../utils/adminLogger';

export default function HelpCenterManagement() {
  const [articles, setArticles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingArticle, setEditingArticle] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    title: '',
    content: '',
    category: 'Genel',
    views: 0,
    status: 'published'
  });

  useEffect(() => {
    const q = query(collection(db, 'help_articles'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setArticles(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredArticles = articles.filter(article => 
    (article.title?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false) ||
    (article.category?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false)
  );

  const handleOpenModal = (article: any = null) => {
    if (article) {
      setEditingArticle(article);
      setFormData({
        title: article.title || '',
        content: article.content || '',
        category: article.category || 'Genel',
        views: article.views || 0,
        status: article.status || 'published'
      });
    } else {
      setEditingArticle(null);
      setFormData({
        title: '',
        content: '',
        category: 'Genel',
        views: 0,
        status: 'published'
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingArticle) {
        await updateDoc(doc(db, 'help_articles', editingArticle.id), {
          ...formData,
          updatedAt: serverTimestamp()
        });
        await logAdminAction(
          'update_help_article',
          `Yardım makalesi güncellendi: ${formData.title}`,
          'system'
        );
      } else {
        await addDoc(collection(db, 'help_articles'), {
          ...formData,
          createdAt: serverTimestamp()
        });
        await logAdminAction(
          'add_help_article',
          `Yeni yardım makalesi eklendi: ${formData.title}`,
          'system'
        );
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving article", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bu makaleyi silmek istediğinize emin misiniz?')) {
      try {
        await deleteDoc(doc(db, 'help_articles', id));
        await logAdminAction(
          'delete_help_article',
          `Yardım makalesi silindi (ID: ${id})`,
          'system'
        );
      } catch (error) {
        console.error("Error deleting article", error);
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
          <h1 className="text-3xl font-bold mb-2">Yardım Merkezi Yönetimi</h1>
          <p className="text-gray-500">Kullanıcılar için SSS ve yardım makalelerini yönetin.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-2xl border border-white/5 w-80">
            <Search size={18} className="text-gray-500" />
            <input 
              type="text" 
              placeholder="Makale veya kategori ara..." 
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
            Yeni Makale
          </button>
        </div>
      </div>

      <div className="bg-[#111111] rounded-3xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-500 text-xs font-bold uppercase tracking-wider border-b border-white/5">
                <th className="px-6 py-4">Makale Başlığı</th>
                <th className="px-6 py-4">Kategori</th>
                <th className="px-6 py-4">Görüntülenme</th>
                <th className="px-6 py-4">Durum</th>
                <th className="px-6 py-4 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredArticles.map((article) => (
                <tr key={article.id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-400">
                        <FileText size={18} />
                      </div>
                      <span className="text-sm font-bold">{article.title}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-medium text-gray-400 bg-white/5 px-3 py-1 rounded-full border border-white/5">
                      {article.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-sm text-gray-400">
                    {article.views?.toLocaleString('tr-TR')}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      article.status === 'published' ? 'bg-green-500/10 text-green-400' : 'bg-orange-500/10 text-orange-400'
                    }`}>
                      {article.status === 'published' ? 'Yayında' : 'Taslak'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <button 
                        onClick={() => handleOpenModal(article)}
                        className="p-2 text-gray-500 hover:text-white transition-colors"
                      >
                        <Edit2 size={16} />
                      </button>
                      <button 
                        onClick={() => handleDelete(article.id)}
                        className="p-2 text-gray-500 hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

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
              className="relative bg-[#111111] border border-white/5 w-full max-w-2xl rounded-[40px] overflow-hidden flex flex-col max-h-[90vh]"
            >
              <div className="p-6 border-b border-white/5 flex items-center justify-between shrink-0">
                <h2 className="text-2xl font-bold">{editingArticle ? 'Makaleyi Düzenle' : 'Yeni Makale'}</h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-6 overflow-y-auto custom-scrollbar">
                <form id="article-form" onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Başlık</label>
                    <input 
                      type="text" 
                      required
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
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
                        <option value="Hesap ve Kartlar" className="bg-[#111]">Hesap ve Kartlar</option>
                        <option value="Para Transferi" className="bg-[#111]">Para Transferi</option>
                        <option value="Ödemeler" className="bg-[#111]">Ödemeler</option>
                        <option value="Güvenlik" className="bg-[#111]">Güvenlik</option>
                        <option value="Cashback" className="bg-[#111]">Cashback</option>
                        <option value="Diğer" className="bg-[#111]">Diğer</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Durum</label>
                      <select 
                        className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors appearance-none font-bold"
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                      >
                        <option value="published" className="bg-[#111]">Yayında</option>
                        <option value="draft" className="bg-[#111]">Taslak</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">İçerik (Markdown Destekli)</label>
                    <textarea 
                      required
                      rows={10}
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors resize-none font-medium"
                      value={formData.content}
                      onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                    />
                  </div>
                </form>
              </div>

              <div className="p-6 border-t border-white/5 shrink-0">
                <button 
                  type="submit"
                  form="article-form"
                  className="w-full py-4 bg-[#FDFF9D] text-black rounded-2xl font-bold hover:scale-[1.02] active:scale-95 transition-transform"
                >
                  {editingArticle ? 'Değişiklikleri Kaydet' : 'Makaleyi Yayınla'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
