import React, { useState, useEffect } from 'react';
import { 
  Users, 
  Search, 
  Filter, 
  MoreVertical, 
  Edit3, 
  Trash2, 
  CheckCircle2, 
  XCircle, 
  ShieldCheck,
  Wallet,
  Mail,
  Phone,
  Calendar,
  ChevronRight,
  ChevronLeft,
  X
} from 'lucide-react';
import { collection, onSnapshot, doc, updateDoc, deleteDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { motion, AnimatePresence } from 'framer-motion';
import { logAdminAction } from '../utils/adminLogger';

export default function UserManagement() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editForm, setEditForm] = useState({
    balance: 0,
    isVerified: false,
    role: 'user'
  });

  useEffect(() => {
    const q = query(collection(db, 'users'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setUsers(usersData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredUsers = users.filter(user => 
    (user.displayName?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false) ||
    (user.email?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false) ||
    (user.accountNumber?.includes(searchTerm) || false)
  );

  const handleEdit = (user: any) => {
    setSelectedUser(user);
    setEditForm({
      balance: user.balance || 0,
      isVerified: user.isVerified || false,
      role: user.role || 'user'
    });
    setIsEditModalOpen(true);
  };

  const handleUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;

    try {
      const userRef = doc(db, 'users', selectedUser.id);
      await updateDoc(userRef, {
        balance: Number(editForm.balance),
        isVerified: editForm.isVerified,
        role: editForm.role
      });

      await logAdminAction(
        'update_user',
        `Kullanıcı ${selectedUser.displayName} (${selectedUser.email}) bilgileri güncellendi. Yeni Bakiye: ${editForm.balance}, Onay: ${editForm.isVerified}, Rol: ${editForm.role}`,
        'user'
      );

      setIsEditModalOpen(false);
      setSelectedUser(null);
    } catch (error) {
      console.error("Error updating user", error);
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
          <h1 className="text-3xl font-bold mb-2">Kullanıcı Yönetimi</h1>
          <p className="text-gray-500">Sistemdeki tüm kullanıcıları görüntüleyin ve yönetin.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-2xl border border-white/5 w-80">
            <Search size={18} className="text-gray-500" />
            <input 
              type="text" 
              placeholder="İsim, e-posta veya hesap no..." 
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
                <th className="px-6 py-4">Kullanıcı</th>
                <th className="px-6 py-4">Hesap No</th>
                <th className="px-6 py-4">Bakiye</th>
                <th className="px-6 py-4">Durum</th>
                <th className="px-6 py-4">Rol</th>
                <th className="px-6 py-4 text-right">İşlemler</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredUsers.map((user) => (
                <tr key={user.id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FDFF9D] to-[#E2E48C] flex items-center justify-center text-black font-bold">
                        {user.displayName?.charAt(0) || 'U'}
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold">{user.displayName}</span>
                        <span className="text-xs text-gray-500">{user.email}</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-sm text-gray-400">
                    {user.accountNumber}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-bold">
                      {user.balance?.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      {user.isVerified ? (
                        <span className="flex items-center gap-1.5 text-xs font-bold text-green-400 bg-green-400/10 px-3 py-1 rounded-full uppercase">
                          <CheckCircle2 size={12} /> Onaylı
                        </span>
                      ) : (
                        <span className="flex items-center gap-1.5 text-xs font-bold text-orange-400 bg-orange-400/10 px-3 py-1 rounded-full uppercase">
                          <XCircle size={12} /> Onaysız
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs font-bold uppercase tracking-wider ${user.role === 'admin' ? 'text-[#FDFF9D]' : 'text-gray-500'}`}>
                      {user.role}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => handleEdit(user)}
                      className="p-2 hover:bg-white/10 rounded-xl transition-colors text-gray-400 hover:text-white"
                    >
                      <Edit3 size={18} />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Modal */}
      <AnimatePresence>
        {isEditModalOpen && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsEditModalOpen(false)}
              className="absolute inset-0 bg-black/80 backdrop-blur-sm"
            />
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="relative bg-[#111111] border border-white/5 w-full max-w-lg rounded-[40px] overflow-hidden"
            >
              <div className="p-8 border-b border-white/5 flex items-center justify-between">
                <h2 className="text-2xl font-bold">Kullanıcıyı Düzenle</h2>
                <button 
                  onClick={() => setIsEditModalOpen(false)}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <form onSubmit={handleUpdate} className="p-8 space-y-6">
                <div className="flex items-center gap-4 p-4 bg-white/5 rounded-3xl mb-6">
                  <div className="w-12 h-12 rounded-full bg-[#FDFF9D] flex items-center justify-center text-black font-bold text-xl">
                    {selectedUser?.displayName?.charAt(0)}
                  </div>
                  <div>
                    <div className="font-bold">{selectedUser?.displayName}</div>
                    <div className="text-xs text-gray-500">{selectedUser?.email}</div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-400 ml-2">Bakiye (₺)</label>
                  <div className="relative">
                    <Wallet className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={20} />
                    <input 
                      type="number" 
                      value={editForm.balance}
                      onChange={(e) => setEditForm({ ...editForm, balance: Number(e.target.value) })}
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-400 ml-2">Rol</label>
                    <select 
                      value={editForm.role}
                      onChange={(e) => setEditForm({ ...editForm, role: e.target.value as any })}
                      className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-4 outline-none focus:border-[#FDFF9D] transition-colors font-bold appearance-none"
                    >
                      <option value="user" className="bg-[#111111]">User</option>
                      <option value="admin" className="bg-[#111111]">Admin</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-gray-400 ml-2">Doğrulama</label>
                    <div 
                      onClick={() => setEditForm({ ...editForm, isVerified: !editForm.isVerified })}
                      className={`w-full py-4 px-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-center gap-2 font-bold ${
                        editForm.isVerified 
                          ? 'bg-green-400/10 border-green-400/20 text-green-400' 
                          : 'bg-orange-400/10 border-orange-400/20 text-orange-400'
                      }`}
                    >
                      {editForm.isVerified ? <CheckCircle2 size={18} /> : <XCircle size={18} />}
                      {editForm.isVerified ? 'Onaylı' : 'Onaysız'}
                    </div>
                  </div>
                </div>

                <div className="pt-4 flex gap-4">
                  <button 
                    type="button"
                    onClick={() => setIsEditModalOpen(false)}
                    className="flex-1 py-4 rounded-2xl bg-white/5 font-bold hover:bg-white/10 transition-colors"
                  >
                    İptal
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-4 rounded-2xl bg-[#FDFF9D] text-black font-bold hover:scale-[1.02] transition-transform"
                  >
                    Kaydet
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
