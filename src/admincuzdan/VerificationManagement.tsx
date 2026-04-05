import React, { useState, useEffect } from 'react';
import { 
  ShieldCheck, 
  Search, 
  Filter, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  User, 
  Mail, 
  Calendar,
  ChevronRight,
  X,
  BadgeCheck,
  Eye
} from 'lucide-react';
import { collection, onSnapshot, query, orderBy, doc, updateDoc, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { motion, AnimatePresence } from 'framer-motion';
import { logAdminAction } from '../utils/adminLogger';

export default function VerificationManagement() {
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedReq, setSelectedReq] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const q = query(collection(db, 'verification_requests'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const reqData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setRequests(reqData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredRequests = requests.filter(req => 
    (req.userEmail?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false) ||
    (req.idInfo?.tcNo?.includes(searchTerm) || false)
  );

  const handleApprove = async (req: any) => {
    try {
      const reqRef = doc(db, 'verification_requests', req.id);
      const userRef = doc(db, 'users', req.userId);
      
      await updateDoc(reqRef, { status: 'approved', updatedAt: serverTimestamp() });
      await updateDoc(userRef, { isVerified: true });
      
      await logAdminAction(
        'approve_verification',
        `Kullanıcı ${req.userEmail} kimliği onaylandı.`,
        'verification'
      );
      
      // Notify user
      await addDoc(collection(db, 'notifications'), {
        userId: req.userId,
        title: 'Hesabınız Onaylandı',
        message: 'Kimlik doğrulama işleminiz başarıyla tamamlandı. Artık tüm özellikleri kullanabilirsiniz.',
        type: 'system',
        read: false,
        createdAt: serverTimestamp()
      });
      
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error approving verification", error);
    }
  };

  const handleReject = async (req: any) => {
    try {
      const reqRef = doc(db, 'verification_requests', req.id);
      await updateDoc(reqRef, { status: 'rejected', updatedAt: serverTimestamp() });
      
      await logAdminAction(
        'reject_verification',
        `Kullanıcı ${req.userEmail} kimliği reddedildi.`,
        'verification'
      );
      
      // Notify user
      await addDoc(collection(db, 'notifications'), {
        userId: req.userId,
        title: 'Doğrulama Reddedildi',
        message: 'Kimlik doğrulama işleminiz reddedildi. Lütfen bilgilerinizi kontrol edip tekrar deneyin.',
        type: 'alert',
        read: false,
        createdAt: serverTimestamp()
      });
      
      setIsModalOpen(false);
    } catch (error) {
      console.error("Error rejecting verification", error);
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
          <h1 className="text-3xl font-bold mb-2">Kimlik Doğrulama</h1>
          <p className="text-gray-500">Kullanıcıların gönderdiği kimlik doğrulama taleplerini inceleyin.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-2xl border border-white/5 w-80">
            <Search size={18} className="text-gray-500" />
            <input 
              type="text" 
              placeholder="E-posta veya T.C. No ara..." 
              className="bg-transparent border-none outline-none text-sm w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="bg-[#111111] rounded-3xl border border-white/5 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-500 text-xs font-bold uppercase tracking-wider border-b border-white/5">
                <th className="px-6 py-4">Kullanıcı</th>
                <th className="px-6 py-4">T.C. No</th>
                <th className="px-6 py-4">Durum</th>
                <th className="px-6 py-4">Tarih</th>
                <th className="px-6 py-4 text-right">İşlem</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredRequests.map((req) => (
                <tr key={req.id} className="hover:bg-white/5 transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-gray-400">
                        <User size={20} />
                      </div>
                      <div className="flex flex-col">
                        <span className="text-sm font-bold">{req.userEmail}</span>
                        <span className="text-xs text-gray-500">ID: {req.userId?.slice(0, 8)}...</span>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-sm text-gray-400">
                    {req.idInfo?.tcNo}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                      req.status === 'approved' ? 'bg-green-500/10 text-green-400' : 
                      req.status === 'pending' ? 'bg-orange-500/10 text-orange-400' : 
                      'bg-red-500/10 text-red-400'
                    }`}>
                      {req.status === 'approved' ? 'Onaylandı' : req.status === 'pending' ? 'Bekliyor' : 'Reddedildi'}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-500">
                    {req.createdAt?.toDate?.()?.toLocaleString('tr-TR') || 'Şimdi'}
                  </td>
                  <td className="px-6 py-4 text-right">
                    <button 
                      onClick={() => { setSelectedReq(req); setIsModalOpen(true); }}
                      className="p-2 hover:bg-white/10 rounded-xl transition-colors text-[#FDFF9D]"
                    >
                      <Eye size={18} />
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
              className="relative bg-[#111111] border border-white/5 w-full max-w-lg rounded-[40px] overflow-hidden"
            >
              <div className="p-8 border-b border-white/5 flex items-center justify-between">
                <h2 className="text-2xl font-bold">Talep Detayı</h2>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="p-2 hover:bg-white/5 rounded-full transition-colors"
                >
                  <X size={24} />
                </button>
              </div>

              <div className="p-8 space-y-6">
                <div className="space-y-4">
                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                    <span className="text-xs text-gray-500 block mb-1">E-posta</span>
                    <span className="text-sm font-bold">{selectedReq?.userEmail}</span>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                      <span className="text-xs text-gray-500 block mb-1">T.C. Kimlik No</span>
                      <span className="text-sm font-bold">{selectedReq?.idInfo?.tcNo}</span>
                    </div>
                    <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                      <span className="text-xs text-gray-500 block mb-1">Doğum Tarihi</span>
                      <span className="text-sm font-bold">{selectedReq?.idInfo?.birthDate}</span>
                    </div>
                  </div>

                  <div className="p-4 bg-white/5 rounded-2xl border border-white/5">
                    <span className="text-xs text-gray-500 block mb-1">Seri No</span>
                    <span className="text-sm font-bold">{selectedReq?.idInfo?.serialNo}</span>
                  </div>
                </div>

                {selectedReq?.status === 'pending' && (
                  <div className="pt-4 flex gap-4">
                    <button 
                      onClick={() => handleReject(selectedReq)}
                      className="flex-1 py-4 rounded-2xl bg-red-500/10 text-red-500 border border-red-500/20 font-bold hover:bg-red-500/20 transition-colors"
                    >
                      Reddet
                    </button>
                    <button 
                      onClick={() => handleApprove(selectedReq)}
                      className="flex-1 py-4 rounded-2xl bg-[#FDFF9D] text-black font-bold hover:scale-[1.02] transition-transform"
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
