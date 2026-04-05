import React, { useState, useEffect } from 'react';
import { 
  Bell, 
  Send, 
  Users, 
  User, 
  Search, 
  CheckCircle2, 
  AlertCircle, 
  Info, 
  CreditCard,
  Smartphone,
  X,
  History,
  Trash2,
  ChevronRight
} from 'lucide-react';
import { collection, onSnapshot, query, orderBy, addDoc, serverTimestamp, getDocs, limit, deleteDoc, doc } from 'firebase/firestore';
import { db } from '../firebase';
import { motion, AnimatePresence } from 'framer-motion';

export default function NotificationManagement() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [targetType, setTargetType] = useState<'all' | 'specific'>('all');
  const [selectedUserId, setSelectedUserId] = useState('');
  const [notifForm, setNotifForm] = useState({
    title: '',
    message: '',
    type: 'info' as 'info' | 'alert' | 'payment' | 'system'
  });

  useEffect(() => {
    const q = query(collection(db, 'notifications'), orderBy('createdAt', 'desc'), limit(20));
    const unsubscribeNotifs = onSnapshot(q, (snapshot) => {
      const notifData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setNotifications(notifData);
      setLoading(false);
    });

    const unsubscribeUsers = onSnapshot(collection(db, 'users'), (snapshot) => {
      const usersData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setUsers(usersData);
    });

    return () => {
      unsubscribeNotifs();
      unsubscribeUsers();
    };
  }, []);

  const filteredUsers = users.filter(user => 
    (user.displayName?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false) ||
    (user.email?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false)
  );

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!notifForm.title || !notifForm.message) return;
    if (targetType === 'specific' && !selectedUserId) return;

    setSending(true);
    try {
      if (targetType === 'all') {
        // Send to all users
        const promises = users.map(user => 
          addDoc(collection(db, 'notifications'), {
            userId: user.id,
            ...notifForm,
            read: false,
            createdAt: serverTimestamp()
          })
        );
        await Promise.all(promises);
      } else {
        // Send to specific user
        await addDoc(collection(db, 'notifications'), {
          userId: selectedUserId,
          ...notifForm,
          read: false,
          createdAt: serverTimestamp()
        });
      }

      setNotifForm({ title: '', message: '', type: 'info' });
      setSelectedUserId('');
      setTargetType('all');
      alert('Bildirim başarıyla gönderildi!');
    } catch (error) {
      console.error("Error sending notifications", error);
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'notifications', id));
    } catch (error) {
      console.error("Error deleting notification", error);
    }
  };

  const notifTypes = [
    { value: 'info', label: 'Bilgi', icon: Info, color: 'bg-blue-500/10 text-blue-400' },
    { value: 'alert', label: 'Uyarı', icon: AlertCircle, color: 'bg-red-500/10 text-red-400' },
    { value: 'payment', label: 'Ödeme', icon: CreditCard, color: 'bg-green-500/10 text-green-400' },
    { value: 'system', label: 'Sistem', icon: Smartphone, color: 'bg-purple-500/10 text-purple-400' },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-4 border-[#FDFF9D] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      {/* Send Notification Form */}
      <div className="space-y-8">
        <div>
          <h1 className="text-3xl font-bold mb-2">Bildirim Gönder</h1>
          <p className="text-gray-500">Kullanıcılara anlık bildirimler gönderin.</p>
        </div>

        <form onSubmit={handleSend} className="bg-[#111111] p-8 rounded-[40px] border border-white/5 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <button 
              type="button"
              onClick={() => setTargetType('all')}
              className={`p-4 rounded-2xl border transition-all flex items-center justify-center gap-3 font-bold ${
                targetType === 'all' ? 'bg-[#FDFF9D] text-black border-[#FDFF9D]' : 'bg-white/5 border-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              <Users size={20} /> Tüm Kullanıcılar
            </button>
            <button 
              type="button"
              onClick={() => setTargetType('specific')}
              className={`p-4 rounded-2xl border transition-all flex items-center justify-center gap-3 font-bold ${
                targetType === 'specific' ? 'bg-[#FDFF9D] text-black border-[#FDFF9D]' : 'bg-white/5 border-white/5 text-gray-400 hover:bg-white/10'
              }`}
            >
              <User size={20} /> Özel Kullanıcı
            </button>
          </div>

          <AnimatePresence mode="wait">
            {targetType === 'specific' && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="space-y-4"
              >
                <div className="relative">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                  <input 
                    type="text" 
                    placeholder="Kullanıcı ara..." 
                    className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-[#FDFF9D] transition-colors"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
                {searchTerm && (
                  <div className="max-h-40 overflow-y-auto bg-white/5 rounded-2xl border border-white/5 custom-scrollbar">
                    {filteredUsers.map(user => (
                      <div 
                        key={user.id}
                        onClick={() => { setSelectedUserId(user.id); setSearchTerm(''); }}
                        className={`p-4 flex items-center gap-3 cursor-pointer hover:bg-white/5 transition-colors ${selectedUserId === user.id ? 'bg-[#FDFF9D]/10' : ''}`}
                      >
                        <div className="w-8 h-8 rounded-full bg-[#FDFF9D] flex items-center justify-center text-black font-bold text-xs">
                          {user.displayName?.charAt(0)}
                        </div>
                        <div className="flex flex-col">
                          <span className="text-sm font-bold">{user.displayName}</span>
                          <span className="text-xs text-gray-500">{user.email}</span>
                        </div>
                        {selectedUserId === user.id && <CheckCircle2 size={16} className="ml-auto text-[#FDFF9D]" />}
                      </div>
                    ))}
                  </div>
                )}
                {selectedUserId && !searchTerm && (
                  <div className="flex items-center gap-3 p-4 bg-[#FDFF9D]/10 rounded-2xl border border-[#FDFF9D]/20">
                    <CheckCircle2 size={18} className="text-[#FDFF9D]" />
                    <span className="text-sm font-bold">Hedef: {users.find(u => u.id === selectedUserId)?.displayName}</span>
                    <button onClick={() => setSelectedUserId('')} className="ml-auto p-1 hover:bg-white/10 rounded-full"><X size={14} /></button>
                  </div>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-3">
              {notifTypes.map(type => (
                <button 
                  key={type.value}
                  type="button"
                  onClick={() => setNotifForm({ ...notifForm, type: type.value as any })}
                  className={`flex flex-col items-center gap-2 p-3 rounded-2xl border transition-all ${
                    notifForm.type === type.value ? 'bg-[#FDFF9D]/10 border-[#FDFF9D]/30' : 'bg-white/5 border-white/5 hover:bg-white/10'
                  }`}
                >
                  <div className={`p-2 rounded-xl ${type.color}`}>
                    <type.icon size={18} />
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-wider">{type.label}</span>
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Başlık</label>
              <input 
                type="text" 
                placeholder="Bildirim başlığı..." 
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                value={notifForm.title}
                onChange={(e) => setNotifForm({ ...notifForm, title: e.target.value })}
              />
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Mesaj</label>
              <textarea 
                placeholder="Bildirim içeriği..." 
                rows={4}
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-medium resize-none"
                value={notifForm.message}
                onChange={(e) => setNotifForm({ ...notifForm, message: e.target.value })}
              />
            </div>
          </div>

          <button 
            type="submit"
            disabled={sending}
            className="w-full py-5 bg-[#FDFF9D] text-black rounded-3xl font-bold flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {sending ? (
              <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <>Gönder <Send size={20} /></>
            )}
          </button>
        </form>
      </div>

      {/* Notification History */}
      <div className="space-y-8">
        <div>
          <h2 className="text-3xl font-bold mb-2 flex items-center gap-3">
            <History size={28} className="text-[#FDFF9D]" />
            Son Bildirimler
          </h2>
          <p className="text-gray-500">Sistem üzerinden gönderilen son 20 bildirim.</p>
        </div>

        <div className="space-y-4 max-h-[700px] overflow-y-auto pr-2 custom-scrollbar">
          {notifications.map((notif) => {
            const typeInfo = notifTypes.find(t => t.value === notif.type) || notifTypes[0];
            return (
              <motion.div 
                key={notif.id}
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-[#111111] p-6 rounded-3xl border border-white/5 group hover:border-white/10 transition-all"
              >
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${typeInfo.color}`}>
                      <typeInfo.icon size={18} />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-xs font-bold text-gray-500 uppercase tracking-wider">{typeInfo.label}</span>
                      <span className="text-sm font-bold">{notif.title}</span>
                    </div>
                  </div>
                  <button 
                    onClick={() => handleDelete(notif.id)}
                    className="p-2 text-gray-600 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                <p className="text-sm text-gray-400 leading-relaxed mb-4">{notif.message}</p>
                <div className="flex items-center justify-between pt-4 border-t border-white/5">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded-full bg-white/5 flex items-center justify-center text-[10px] font-bold">
                      {notif.userId?.slice(0, 2).toUpperCase()}
                    </div>
                    <span className="text-xs text-gray-500">Kullanıcı: {notif.userId?.slice(0, 8)}...</span>
                  </div>
                  <span className="text-[10px] text-gray-600 font-medium">
                    {notif.createdAt?.toDate?.()?.toLocaleString('tr-TR') || 'Şimdi'}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
