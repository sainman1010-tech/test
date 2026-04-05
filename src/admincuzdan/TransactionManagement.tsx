import React, { useState, useEffect } from 'react';
import { 
  ArrowLeftRight, 
  Search, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Download,
  Calendar,
  ChevronRight,
  MoreVertical,
  X,
  ShieldCheck,
  Activity
} from 'lucide-react';
import { collection, onSnapshot, query, orderBy, doc, updateDoc, getDoc, runTransaction, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { motion, AnimatePresence } from 'framer-motion';
import { logAdminAction } from '../utils/adminLogger';

export default function TransactionManagement() {
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedTx, setSelectedTx] = useState<any>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'transactions'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const txData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setTransactions(txData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredTransactions = transactions.filter(tx => 
    (tx.title?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false) ||
    (tx.userId?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false) ||
    (tx.id?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false)
  );

  const handleApprove = async (tx: any) => {
    if (tx.status !== 'pending') return;

    try {
      await runTransaction(db, async (transaction) => {
        const txRef = doc(db, 'transactions', tx.id);
        const userRef = doc(db, 'users', tx.userId);
        const userDoc = await transaction.get(userRef);

        if (!userDoc.exists()) throw new Error("Kullanıcı bulunamadı!");

        const currentBalance = userDoc.data().balance || 0;
        
        // If it's a deposit, add to balance. If it's a withdrawal, it should have been deducted already or we deduct now.
        // Let's assume for this demo that 'pending' is for deposits that need verification.
        if (tx.type === 'deposit') {
          transaction.update(userRef, { balance: currentBalance + tx.amount });
        }

        transaction.update(txRef, { status: 'completed', updatedAt: serverTimestamp() });
        
        // Notify user
        const notifRef = doc(collection(db, 'notifications'));
        transaction.set(notifRef, {
          userId: tx.userId,
          title: 'İşlem Onaylandı',
          message: `${tx.amount.toLocaleString('tr-TR')} ₺ tutarındaki işleminiz onaylandı.`,
          type: 'payment',
          read: false,
          createdAt: serverTimestamp()
        });
      });

      await logAdminAction(
        'approve_transaction',
        `İşlem onaylandı (ID: ${tx.id}). Tutar: ${tx.amount} ₺, Tür: ${tx.type}`,
        'transaction'
      );

      setIsDetailModalOpen(false);
    } catch (error) {
      console.error("Error approving transaction", error);
    }
  };

  const handleReject = async (tx: any) => {
    if (tx.status !== 'pending') return;

    try {
      const txRef = doc(db, 'transactions', tx.id);
      await updateDoc(txRef, { status: 'rejected', updatedAt: serverTimestamp() });
      
      await logAdminAction(
        'reject_transaction',
        `İşlem reddedildi (ID: ${tx.id}). Tutar: ${tx.amount} ₺, Tür: ${tx.type}`,
        'transaction'
      );
      
      // Notify user
      const notifRef = doc(collection(db, 'notifications'));
      await updateDoc(notifRef, {
        userId: tx.userId,
        title: 'İşlem Reddedildi',
        message: `${tx.amount.toLocaleString('tr-TR')} ₺ tutarındaki işleminiz reddedildi.`,
        type: 'alert',
        read: false,
        createdAt: serverTimestamp()
      });
      
      setIsDetailModalOpen(false);
    } catch (error) {
      console.error("Error rejecting transaction", error);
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
          <h1 className="text-3xl font-bold mb-2">İşlem Geçmişi</h1>
          <p className="text-gray-500">Sistemdeki tüm para transferlerini ve ödemeleri takip edin.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-2xl border border-white/5 w-80">
            <Search size={18} className="text-gray-500" />
            <input 
              type="text" 
              placeholder="İşlem ID, kullanıcı veya başlık..." 
              className="bg-transparent border-none outline-none text-sm w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <button className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-colors">
            <Download size={20} />
          </button>
        </div>
      </div>

      <div className="bg-[#111111] rounded-3xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-500 text-xs font-bold uppercase tracking-wider border-b border-white/5">
                <th className="px-6 py-4">İşlem ID</th>
                <th className="px-6 py-4">Kullanıcı</th>
                <th className="px-6 py-4">Tür</th>
                <th className="px-6 py-4">Tutar</th>
                <th className="px-6 py-4">Durum</th>
                <th className="px-6 py-4">Tarih</th>
                <th className="px-6 py-4 text-right">Detay</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredTransactions.map((tx) => (
                <tr key={tx.id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-4 font-mono text-xs text-gray-500">
                    #{tx.id?.slice(0, 8)}
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-medium">{tx.userId?.slice(0, 12)}...</span>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className={`p-1.5 rounded-lg ${tx.type === 'deposit' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                        {tx.type === 'deposit' ? <ArrowDownLeft size={14} /> : <ArrowUpRight size={14} />}
                      </div>
                      <span className="text-sm font-medium">{tx.title}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-sm font-bold ${tx.type === 'deposit' ? 'text-green-400' : 'text-red-400'}`}>
                      {tx.type === 'deposit' ? '+' : '-'}{tx.amount?.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      tx.status === 'completed' ? 'bg-green-500/10 text-green-400' : 
                      tx.status === 'pending' ? 'bg-orange-500/10 text-orange-400' : 
                      'bg-red-500/10 text-red-400'
                    }`}>
                      {tx.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-500">
                    {tx.createdAt?.toDate?.()?.toLocaleString('tr-TR') || 'Şimdi'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => { setSelectedTx(tx); setIsDetailModalOpen(true); }}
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
                <h2 className="text-2xl font-bold">İşlem Detayı</h2>
                <button 
                  onClick={() => setIsDetailModalOpen(false)}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-8 space-y-6">
                <div className="flex flex-col items-center text-center p-6 bg-white/5 rounded-3xl border border-white/5">
                  <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${
                    selectedTx?.type === 'deposit' ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'
                  }`}>
                    {selectedTx?.type === 'deposit' ? <ArrowDownLeft size={32} /> : <ArrowUpRight size={32} />}
                  </div>
                  <h3 className="text-3xl font-bold mb-1">
                    {selectedTx?.type === 'deposit' ? '+' : '-'}{selectedTx?.amount?.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺
                  </h3>
                  <span className="text-gray-500 font-medium">{selectedTx?.title}</span>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                    <span className="text-xs text-gray-500 block mb-1">İşlem ID</span>
                    <span className="text-sm font-mono truncate block">{selectedTx?.id}</span>
                  </div>
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                    <span className="text-xs text-gray-500 block mb-1">Kullanıcı ID</span>
                    <span className="text-sm font-mono truncate block">{selectedTx?.userId}</span>
                  </div>
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                    <span className="text-xs text-gray-500 block mb-1">Durum</span>
                    <span className={`text-sm font-bold uppercase ${
                      selectedTx?.status === 'completed' ? 'text-green-400' : 
                      selectedTx?.status === 'pending' ? 'text-orange-400' : 
                      'text-red-400'
                    }`}>{selectedTx?.status}</span>
                  </div>
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                    <span className="text-xs text-gray-500 block mb-1">Tarih</span>
                    <span className="text-sm font-medium">{selectedTx?.createdAt?.toDate?.()?.toLocaleString('tr-TR') || 'Şimdi'}</span>
                  </div>
                </div>

                {selectedTx?.description && (
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                    <span className="text-xs text-gray-500 block mb-1">Açıklama</span>
                    <p className="text-sm leading-relaxed">{selectedTx.description}</p>
                  </div>
                )}

                {selectedTx?.status === 'pending' && (
                  <div className="pt-4 flex gap-4">
                    <button 
                      onClick={() => handleReject(selectedTx)}
                      className="flex-1 py-4 rounded-2xl bg-red-500/10 text-red-500 border border-red-500/20 font-bold hover:bg-red-500/20 transition-colors"
                    >
                      Reddet
                    </button>
                    <button 
                      onClick={() => handleApprove(selectedTx)}
                      className="flex-1 py-4 rounded-2xl bg-green-500 text-black font-bold hover:scale-[1.02] transition-transform"
                    >
                      Onayla
                    </button>
                  </div>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
