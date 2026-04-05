import React, { useState, useEffect } from 'react';
import { 
  Landmark, 
  Search, 
  Plus, 
  Edit2, 
  Trash2, 
  CheckCircle2, 
  XCircle,
  X,
  Copy
} from 'lucide-react';
import { collection, onSnapshot, query, orderBy, addDoc, updateDoc, deleteDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { motion, AnimatePresence } from 'framer-motion';

export default function BankAccountsManagement() {
  const [accounts, setAccounts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAccount, setEditingAccount] = useState<any>(null);
  
  const [formData, setFormData] = useState({
    bankName: '',
    accountHolder: '',
    iban: '',
    status: 'active'
  });

  useEffect(() => {
    const q = query(collection(db, 'system_bank_accounts'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const accountData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setAccounts(accountData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredAccounts = accounts.filter(account => 
    (account.bankName?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false) ||
    (account.accountHolder?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false) ||
    (account.iban?.includes(searchTerm) || false)
  );

  const handleOpenModal = (account: any = null) => {
    if (account) {
      setEditingAccount(account);
      setFormData({
        bankName: account.bankName || '',
        accountHolder: account.accountHolder || '',
        iban: account.iban || '',
        status: account.status || 'active'
      });
    } else {
      setEditingAccount(null);
      setFormData({
        bankName: '',
        accountHolder: '',
        iban: '',
        status: 'active'
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      if (editingAccount) {
        await updateDoc(doc(db, 'system_bank_accounts', editingAccount.id), {
          ...formData,
          updatedAt: serverTimestamp()
        });
      } else {
        await addDoc(collection(db, 'system_bank_accounts'), {
          ...formData,
          createdAt: serverTimestamp()
        });
      }
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error saving bank account", error);
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Bu banka hesabını silmek istediğinize emin misiniz?')) {
      try {
        await deleteDoc(doc(db, 'system_bank_accounts', id));
      } catch (error) {
        console.error("Error deleting bank account", error);
      }
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    // Could add a small toast notification here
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
          <h1 className="text-3xl font-bold mb-2">Banka Hesapları</h1>
          <p className="text-gray-500">Kullanıcıların para yatırabileceği sistem banka hesaplarını yönetin.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-2xl border border-white/5 w-80">
            <Search size={18} className="text-gray-500" />
            <input 
              type="text" 
              placeholder="Banka, Alıcı veya IBAN ara..." 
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
            Yeni Hesap
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredAccounts.map((account) => (
          <motion.div 
            key={account.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-[#111111] p-6 rounded-[32px] border border-white/5 group hover:border-white/10 transition-all flex flex-col relative overflow-hidden"
          >
            <div className="absolute -right-6 -top-6 w-24 h-24 bg-white/5 rounded-full blur-2xl pointer-events-none"></div>
            
            <div className="flex items-start justify-between mb-6 relative z-10">
              <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-white border border-white/10">
                <Landmark size={24} />
              </div>
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => handleOpenModal(account)}
                  className="p-2 text-gray-500 hover:text-white transition-colors"
                >
                  <Edit2 size={16} />
                </button>
                <button 
                  onClick={() => handleDelete(account.id)}
                  className="p-2 text-gray-500 hover:text-red-400 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
            
            <h3 className="text-xl font-bold mb-1 relative z-10">{account.bankName}</h3>
            <p className="text-sm text-gray-400 mb-6 relative z-10">{account.accountHolder}</p>
            
            <div className="bg-white/5 p-4 rounded-2xl mb-6 relative z-10 flex items-center justify-between group/iban cursor-pointer hover:bg-white/10 transition-colors" onClick={() => copyToClipboard(account.iban)}>
              <div className="flex flex-col">
                <span className="text-[10px] text-gray-500 uppercase font-bold block mb-1">IBAN</span>
                <span className="text-sm font-mono tracking-wider">{account.iban}</span>
              </div>
              <Copy size={16} className="text-gray-500 group-hover/iban:text-white transition-colors" />
            </div>

            <div className="flex items-center justify-between pt-4 border-t border-white/5 mt-auto relative z-10">
              <span className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                account.status === 'active' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
              }`}>
                {account.status === 'active' ? <CheckCircle2 size={12} /> : <XCircle size={12} />}
                {account.status === 'active' ? 'Aktif' : 'Pasif'}
              </span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Account Modal */}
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
                <h2 className="text-2xl font-bold">{editingAccount ? 'Hesabı Düzenle' : 'Yeni Banka Hesabı'}</h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-6 overflow-y-auto custom-scrollbar">
                <form id="account-form" onSubmit={handleSubmit} className="space-y-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Banka Adı</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Örn: Ziraat Bankası"
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                      value={formData.bankName}
                      onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Alıcı Adı (Hesap Sahibi)</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Örn: Papara Elektronik Para A.Ş."
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                      value={formData.accountHolder}
                      onChange={(e) => setFormData({ ...formData, accountHolder: e.target.value })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">IBAN</label>
                    <input 
                      type="text" 
                      required
                      placeholder="TR00 0000 0000 0000 0000 0000 00"
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-mono tracking-wider"
                      value={formData.iban}
                      onChange={(e) => setFormData({ ...formData, iban: e.target.value.toUpperCase() })}
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Durum</label>
                    <select 
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors appearance-none font-bold"
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                    >
                      <option value="active" className="bg-[#111]">Aktif (Kullanıcılar görebilir)</option>
                      <option value="inactive" className="bg-[#111]">Pasif (Gizli)</option>
                    </select>
                  </div>
                </form>
              </div>

              <div className="p-6 border-t border-white/5 shrink-0">
                <button 
                  type="submit"
                  form="account-form"
                  className="w-full py-4 bg-[#FDFF9D] text-black rounded-2xl font-bold hover:scale-[1.02] active:scale-95 transition-transform"
                >
                  {editingAccount ? 'Değişiklikleri Kaydet' : 'Hesabı Ekle'}
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
