import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Users, 
  ArrowUpRight, 
  ArrowDownLeft, 
  Wallet, 
  TrendingUp, 
  Clock, 
  ShieldCheck,
  ChevronRight,
  Activity,
  ArrowLeftRight,
  Bell
} from 'lucide-react';
import { collection, query, getDocs, limit, orderBy, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { motion } from 'framer-motion';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar
} from 'recharts';

export default function AdminDashboard() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalBalance: 0,
    totalTransactions: 0,
    pendingTransactions: 0
  });
  const [recentTransactions, setRecentTransactions] = useState<any[]>([]);
  const [chartData, setChartData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Real-time stats
    const usersUnsubscribe = onSnapshot(collection(db, 'users'), (snapshot) => {
      let balance = 0;
      snapshot.docs.forEach(doc => {
        balance += doc.data().balance || 0;
      });
      setStats(prev => ({ ...prev, totalUsers: snapshot.size, totalBalance: balance }));
    });

    const transactionsUnsubscribe = onSnapshot(collection(db, 'transactions'), (snapshot) => {
      const pending = snapshot.docs.filter(doc => doc.data().status === 'pending').length;
      setStats(prev => ({ ...prev, totalTransactions: snapshot.size, pendingTransactions: pending }));
      
      // Get recent 5
      const recent = snapshot.docs
        .map(doc => ({ id: doc.id, ...doc.data() }))
        .sort((a: any, b: any) => b.createdAt?.seconds - a.createdAt?.seconds)
        .slice(0, 5);
      setRecentTransactions(recent);

      // Aggregate chart data (last 7 days)
      const days = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
      const aggregatedData: Record<string, { volume: number, users: number }> = {};
      
      // Initialize last 7 days
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dayName = days[d.getDay()];
        aggregatedData[dayName] = { volume: 0, users: Math.floor(Math.random() * 50) + 10 }; // Mock users for now
      }

      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.createdAt && data.status === 'completed') {
          const date = data.createdAt.toDate();
          const dayName = days[date.getDay()];
          if (aggregatedData[dayName]) {
            aggregatedData[dayName].volume += data.amount || 0;
          }
        }
      });

      const formattedChartData = Object.keys(aggregatedData).map(key => ({
        name: key,
        volume: aggregatedData[key].volume,
        users: aggregatedData[key].users
      }));

      // Reorder to start from 6 days ago to today
      const todayIndex = new Date().getDay();
      const orderedChartData = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dayName = days[d.getDay()];
        const found = formattedChartData.find(item => item.name === dayName);
        if (found) orderedChartData.push(found);
      }

      setChartData(orderedChartData);
      setLoading(false);
    });

    return () => {
      usersUnsubscribe();
      transactionsUnsubscribe();
    };
  }, []);

  const statCards = [
    { 
      label: 'Toplam Kullanıcı', 
      value: stats.totalUsers.toLocaleString(), 
      icon: Users, 
      color: 'bg-blue-500/10 text-blue-400',
      trend: '+12% bu ay'
    },
    { 
      label: 'Toplam Bakiye', 
      value: `${stats.totalBalance.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺`, 
      icon: Wallet, 
      color: 'bg-green-500/10 text-green-400',
      trend: '+5.2% bu hafta'
    },
    { 
      label: 'Toplam İşlem', 
      value: stats.totalTransactions.toLocaleString(), 
      icon: ArrowUpRight, 
      color: 'bg-purple-500/10 text-purple-400',
      trend: '+24% bugün'
    },
    { 
      label: 'Bekleyen İşlemler', 
      value: stats.pendingTransactions.toString(), 
      icon: Clock, 
      color: 'bg-orange-500/10 text-orange-400',
      trend: 'Acil müdahale'
    },
  ];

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
          <h1 className="text-3xl font-bold mb-2">Dashboard</h1>
          <p className="text-gray-500">Sistem genelindeki tüm verileri buradan takip edebilirsiniz.</p>
        </div>
        <div className="flex items-center gap-3 bg-white/5 p-2 rounded-2xl border border-white/5">
          <button className="px-4 py-2 bg-[#FDFF9D] text-black rounded-xl text-sm font-bold">Günlük</button>
          <button className="px-4 py-2 hover:bg-white/5 rounded-xl text-sm font-medium transition-colors">Haftalık</button>
          <button className="px-4 py-2 hover:bg-white/5 rounded-xl text-sm font-medium transition-colors">Aylık</button>
        </div>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div 
            key={index}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="bg-[#111111] p-6 rounded-3xl border border-white/5 hover:border-[#FDFF9D]/30 transition-all group"
          >
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-2xl ${stat.color}`}>
                <stat.icon size={24} />
              </div>
              <Activity size={16} className="text-gray-600 group-hover:text-[#FDFF9D] transition-colors" />
            </div>
            <div className="space-y-1">
              <span className="text-gray-500 text-sm font-medium">{stat.label}</span>
              <h3 className="text-2xl font-bold tracking-tight">{stat.value}</h3>
            </div>
            <div className="mt-4 pt-4 border-t border-white/5 flex items-center justify-between">
              <span className="text-xs text-gray-400">{stat.trend}</span>
              <ChevronRight size={14} className="text-gray-600" />
            </div>
          </motion.div>
        ))}
      </div>

      {/* Analytics Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-[#111111] p-8 rounded-[40px] border border-white/5">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <Users size={20} className="text-[#FDFF9D]" />
              Kullanıcı Artışı
            </h2>
            <select className="bg-white/5 border border-white/5 rounded-xl px-3 py-1.5 text-xs outline-none">
              <option className="bg-[#111111]">Son 7 Gün</option>
              <option className="bg-[#111111]">Son 30 Gün</option>
            </select>
          </div>
          <div className="h-[300px] w-full min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FDFF9D" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#FDFF9D" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#666', fontSize: 12 }} 
                  dy={10}
                />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111', border: '1px solid #ffffff10', borderRadius: '12px' }}
                  itemStyle={{ color: '#FDFF9D' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="users" 
                  stroke="#FDFF9D" 
                  strokeWidth={3}
                  fillOpacity={1} 
                  fill="url(#colorUsers)" 
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[#111111] p-8 rounded-[40px] border border-white/5">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <ArrowLeftRight size={20} className="text-[#FDFF9D]" />
              İşlem Hacmi
            </h2>
            <select className="bg-white/5 border border-white/5 rounded-xl px-3 py-1.5 text-xs outline-none">
              <option className="bg-[#111111]">Son 7 Gün</option>
              <option className="bg-[#111111]">Son 30 Gün</option>
            </select>
          </div>
          <div className="h-[300px] w-full min-h-[300px]">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <BarChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  axisLine={false} 
                  tickLine={false} 
                  tick={{ fill: '#666', fontSize: 12 }} 
                  dy={10}
                />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111', border: '1px solid #ffffff10', borderRadius: '12px' }}
                  cursor={{ fill: '#ffffff05' }}
                />
                <Bar 
                  dataKey="volume" 
                  fill="#FDFF9D" 
                  radius={[6, 6, 0, 0]}
                  barSize={30}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Transactions */}
        <div className="lg:col-span-2 bg-[#111111] rounded-3xl border border-white/5 overflow-hidden">
          <div className="p-6 border-b border-white/5 flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <ArrowLeftRight size={20} className="text-[#FDFF9D]" />
              Son İşlemler
            </h2>
            <button className="text-sm font-bold text-[#FDFF9D] hover:underline">Tümünü Gör</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="text-gray-500 text-xs font-bold uppercase tracking-wider border-b border-white/5">
                  <th className="px-6 py-4">Kullanıcı</th>
                  <th className="px-6 py-4">İşlem</th>
                  <th className="px-6 py-4">Tutar</th>
                  <th className="px-6 py-4">Durum</th>
                  <th className="px-6 py-4">Tarih</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {recentTransactions.map((tx) => (
                  <tr key={tx.id} className="hover:bg-white/5 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-xs font-bold">
                          {tx.userId?.slice(0, 2).toUpperCase()}
                        </div>
                        <span className="text-sm font-medium">{tx.userId?.slice(0, 8)}...</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex flex-col">
                        <span className="text-sm font-medium">{tx.title}</span>
                        <span className="text-xs text-gray-500">{tx.type}</span>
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
                      {tx.createdAt?.toDate?.()?.toLocaleDateString('tr-TR') || 'Şimdi'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="space-y-6">
          <div className="bg-[#111111] p-6 rounded-3xl border border-white/5">
            <h2 className="text-xl font-bold mb-6 flex items-center gap-2">
              <TrendingUp size={20} className="text-[#FDFF9D]" />
              Hızlı İşlemler
            </h2>
            <div className="space-y-3">
              <button 
                onClick={() => navigate('/admin/notifications')}
                className="w-full p-4 bg-[#FDFF9D] text-black rounded-2xl font-bold flex items-center justify-between hover:scale-[1.02] transition-transform"
              >
                <span>Toplu Bildirim Gönder</span>
                <Bell size={18} />
              </button>
              <button 
                onClick={() => navigate('/admin/settings')}
                className="w-full p-4 bg-white/5 hover:bg-white/10 rounded-2xl font-bold flex items-center justify-between transition-all"
              >
                <span>Sistem Bakım Modu</span>
                <ShieldCheck size={18} className="text-gray-500" />
              </button>
              <button 
                onClick={() => navigate('/admin/reports')}
                className="w-full p-4 bg-white/5 hover:bg-white/10 rounded-2xl font-bold flex items-center justify-between transition-all"
              >
                <span>Günlük Rapor Al</span>
                <Activity size={18} className="text-gray-500" />
              </button>
            </div>
          </div>

          <div className="bg-gradient-to-br from-[#FDFF9D]/10 to-transparent p-6 rounded-3xl border border-[#FDFF9D]/20">
            <h3 className="font-bold mb-2">Sistem Notu</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Bugün bekleyen {stats.pendingTransactions} adet işlem bulunmaktadır. Lütfen kullanıcı güvenliği için en kısa sürede inceleyin.
            </p>
            <button 
              onClick={() => navigate('/admin/transactions')}
              className="mt-4 text-sm font-bold text-[#FDFF9D] flex items-center gap-1 group"
            >
              İncele <ChevronRight size={14} className="group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
