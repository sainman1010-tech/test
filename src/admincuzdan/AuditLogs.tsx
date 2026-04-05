import React, { useState, useEffect } from 'react';
import { 
  Activity, 
  Search, 
  Filter, 
  ShieldAlert, 
  User, 
  Settings, 
  Database,
  AlertTriangle
} from 'lucide-react';
import { collection, onSnapshot, query, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase';
import { motion } from 'framer-motion';

export default function AuditLogs() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // In a real app, this would fetch from an 'audit_logs' collection.
    // For demonstration, we'll mock some data if the collection is empty,
    // or just listen to it.
    const q = query(collection(db, 'audit_logs'), orderBy('timestamp', 'desc'), limit(100));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      if (snapshot.empty) {
        // Mock data for UI demonstration
        setLogs([
          { id: '1', action: 'update_limits', adminEmail: 'admin@papara.com', details: 'Kullanıcı limitleri güncellendi.', timestamp: new Date(Date.now() - 1000 * 60 * 5), type: 'settings' },
          { id: '2', action: 'approve_verification', adminEmail: 'admin@papara.com', details: 'Kullanıcı (ID: 8x92...) kimliği onaylandı.', timestamp: new Date(Date.now() - 1000 * 60 * 45), type: 'user' },
          { id: '3', action: 'freeze_card', adminEmail: 'admin@papara.com', details: 'Kart (Son 4: 1234) donduruldu.', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2), type: 'security' },
          { id: '4', action: 'add_bank_account', adminEmail: 'admin@papara.com', details: 'Yeni sistem banka hesabı (Akbank) eklendi.', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 5), type: 'system' },
          { id: '5', action: 'login', adminEmail: 'admin@papara.com', details: 'Sisteme giriş yapıldı. (IP: 192.168.1.1)', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24), type: 'security' },
        ]);
      } else {
        const logData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        setLogs(logData);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const filteredLogs = logs.filter(log => 
    (log.action?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false) ||
    (log.adminEmail?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false) ||
    (log.details?.toLowerCase()?.includes(searchTerm.toLowerCase()) || false)
  );

  const getIconForType = (type: string) => {
    switch (type) {
      case 'settings': return <Settings size={16} className="text-blue-400" />;
      case 'user': return <User size={16} className="text-green-400" />;
      case 'security': return <ShieldAlert size={16} className="text-red-400" />;
      case 'system': return <Database size={16} className="text-purple-400" />;
      default: return <Activity size={16} className="text-gray-400" />;
    }
  };

  const getBgForType = (type: string) => {
    switch (type) {
      case 'settings': return 'bg-blue-500/10 border-blue-500/20';
      case 'user': return 'bg-green-500/10 border-green-500/20';
      case 'security': return 'bg-red-500/10 border-red-500/20';
      case 'system': return 'bg-purple-500/10 border-purple-500/20';
      default: return 'bg-gray-500/10 border-gray-500/20';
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
          <h1 className="text-3xl font-bold mb-2">Sistem Kayıtları (Audit Logs)</h1>
          <p className="text-gray-500">Yöneticiler tarafından yapılan tüm işlemleri takip edin.</p>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3 bg-white/5 px-4 py-2 rounded-2xl border border-white/5 w-80">
            <Search size={18} className="text-gray-500" />
            <input 
              type="text" 
              placeholder="İşlem, admin veya detay ara..." 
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

      <div className="bg-[#111111] rounded-[40px] border border-white/5 overflow-hidden">
        <div className="p-6 border-b border-white/5 bg-white/5 flex items-center gap-3">
          <AlertTriangle size={20} className="text-[#FDFF9D]" />
          <span className="text-sm font-medium text-gray-300">
            Bu kayıtlar güvenlik amacıyla tutulmaktadır ve silinemez.
          </span>
        </div>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="text-gray-500 text-xs font-bold uppercase tracking-wider border-b border-white/5">
                <th className="px-6 py-4">Tür</th>
                <th className="px-6 py-4">Admin</th>
                <th className="px-6 py-4">İşlem</th>
                <th className="px-6 py-4">Detay</th>
                <th className="px-6 py-4">Tarih</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-white/5 transition-colors">
                  <td className="px-6 py-4">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center border ${getBgForType(log.type)}`}>
                      {getIconForType(log.type)}
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm font-bold">{log.adminEmail}</span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-xs font-mono bg-white/5 px-2 py-1 rounded-md text-gray-300">
                      {log.action}
                    </span>
                  </td>
                  <td className="px-6 py-4">
                    <span className="text-sm text-gray-400">{log.details}</span>
                  </td>
                  <td className="px-6 py-4 text-xs text-gray-500">
                    {log.timestamp?.toDate ? log.timestamp.toDate().toLocaleString('tr-TR') : log.timestamp?.toLocaleString('tr-TR')}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
        {filteredLogs.length === 0 && (
          <div className="p-12 text-center text-gray-500">
            Kayıt bulunamadı.
          </div>
        )}
      </div>
    </div>
  );
}
