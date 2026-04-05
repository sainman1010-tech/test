import React, { useState, useEffect } from 'react';
import { 
  BarChart3, 
  PieChart as PieChartIcon, 
  TrendingUp, 
  Download,
  Calendar,
  Activity,
  ArrowUpRight,
  ArrowDownLeft
} from 'lucide-react';
import { collection, onSnapshot, query, orderBy } from 'firebase/firestore';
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
  Bar,
  PieChart,
  Pie,
  Cell
} from 'recharts';

export default function Reports() {
  const [loading, setLoading] = useState(true);
  const [transactionData, setTransactionData] = useState<any[]>([]);
  const [typeData, setTypeData] = useState<any[]>([]);
  const [stats, setStats] = useState({
    totalVolume: 0,
    depositVolume: 0,
    withdrawVolume: 0,
    transferVolume: 0
  });

  useEffect(() => {
    const q = query(collection(db, 'transactions'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      let total = 0, deposit = 0, withdraw = 0, transfer = 0;
      let typeCount = { deposit: 0, withdraw: 0, send: 0, payment: 0 };
      
      const days = ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'];
      const aggregatedData: Record<string, { deposit: number, withdraw: number }> = {};
      
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        aggregatedData[days[d.getDay()]] = { deposit: 0, withdraw: 0 };
      }

      snapshot.docs.forEach(doc => {
        const data = doc.data();
        if (data.status === 'completed') {
          total += data.amount || 0;
          
          if (data.type === 'deposit') {
            deposit += data.amount;
            typeCount.deposit++;
          } else if (data.type === 'withdraw') {
            withdraw += data.amount;
            typeCount.withdraw++;
          } else if (data.type === 'send') {
            transfer += data.amount;
            typeCount.send++;
          } else if (data.type === 'payment') {
            typeCount.payment++;
          }

          if (data.createdAt) {
            const date = data.createdAt.toDate();
            const dayName = days[date.getDay()];
            if (aggregatedData[dayName]) {
              if (data.type === 'deposit') aggregatedData[dayName].deposit += data.amount;
              if (data.type === 'withdraw' || data.type === 'send') aggregatedData[dayName].withdraw += data.amount;
            }
          }
        }
      });

      setStats({
        totalVolume: total,
        depositVolume: deposit,
        withdrawVolume: withdraw,
        transferVolume: transfer
      });

      setTypeData([
        { name: 'Yatırma', value: typeCount.deposit, color: '#4ade80' },
        { name: 'Çekme', value: typeCount.withdraw, color: '#f87171' },
        { name: 'Transfer', value: typeCount.send, color: '#60a5fa' },
        { name: 'Ödeme', value: typeCount.payment, color: '#c084fc' }
      ]);

      const formattedChartData = Object.keys(aggregatedData).map(key => ({
        name: key,
        Yatırma: aggregatedData[key].deposit,
        Çekme: aggregatedData[key].withdraw
      }));

      const orderedChartData = [];
      for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dayName = days[d.getDay()];
        const found = formattedChartData.find(item => item.name === dayName);
        if (found) orderedChartData.push(found);
      }

      setTransactionData(orderedChartData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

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
          <h1 className="text-3xl font-bold mb-2">Raporlar ve Analizler</h1>
          <p className="text-gray-500">Sistem performansını ve finansal verileri detaylı inceleyin.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white/5 px-4 py-2 rounded-2xl border border-white/5">
            <Calendar size={18} className="text-gray-500" />
            <span className="text-sm font-medium">Son 7 Gün</span>
          </div>
          <button className="px-4 py-2 bg-[#FDFF9D] text-black rounded-2xl font-bold flex items-center gap-2 hover:scale-[1.02] transition-transform">
            <Download size={18} />
            Dışa Aktar
          </button>
        </div>
      </div>

      {/* Top Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-[#111111] p-6 rounded-3xl border border-white/5">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl">
              <Activity size={20} />
            </div>
            <span className="text-gray-500 text-sm font-medium">Toplam Hacim</span>
          </div>
          <h3 className="text-2xl font-bold">{stats.totalVolume.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</h3>
        </div>
        <div className="bg-[#111111] p-6 rounded-3xl border border-white/5">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-green-500/10 text-green-400 rounded-xl">
              <ArrowDownLeft size={20} />
            </div>
            <span className="text-gray-500 text-sm font-medium">Toplam Yatırma</span>
          </div>
          <h3 className="text-2xl font-bold text-green-400">{stats.depositVolume.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</h3>
        </div>
        <div className="bg-[#111111] p-6 rounded-3xl border border-white/5">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-red-500/10 text-red-400 rounded-xl">
              <ArrowUpRight size={20} />
            </div>
            <span className="text-gray-500 text-sm font-medium">Toplam Çekme</span>
          </div>
          <h3 className="text-2xl font-bold text-red-400">{stats.withdrawVolume.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</h3>
        </div>
        <div className="bg-[#111111] p-6 rounded-3xl border border-white/5">
          <div className="flex items-center gap-3 mb-4">
            <div className="p-2 bg-purple-500/10 text-purple-400 rounded-xl">
              <TrendingUp size={20} />
            </div>
            <span className="text-gray-500 text-sm font-medium">Transfer Hacmi</span>
          </div>
          <h3 className="text-2xl font-bold text-purple-400">{stats.transferVolume.toLocaleString('tr-TR', { minimumFractionDigits: 2 })} ₺</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-[#111111] p-8 rounded-[40px] border border-white/5">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <BarChart3 size={20} className="text-[#FDFF9D]" />
              Günlük İşlem Hacmi
            </h2>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={transactionData}>
                <defs>
                  <linearGradient id="colorDeposit" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4ade80" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#4ade80" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorWithdraw" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f87171" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#f87171" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#666', fontSize: 12 }} dy={10} />
                <YAxis hide />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#111', border: '1px solid #ffffff10', borderRadius: '12px' }}
                />
                <Area type="monotone" dataKey="Yatırma" stroke="#4ade80" strokeWidth={3} fillOpacity={1} fill="url(#colorDeposit)" />
                <Area type="monotone" dataKey="Çekme" stroke="#f87171" strokeWidth={3} fillOpacity={1} fill="url(#colorWithdraw)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Pie Chart */}
        <div className="bg-[#111111] p-8 rounded-[40px] border border-white/5 flex flex-col">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <PieChartIcon size={20} className="text-[#FDFF9D]" />
              İşlem Dağılımı
            </h2>
          </div>
          <div className="flex-1 flex flex-col items-center justify-center">
            <div className="h-[200px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={typeData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {typeData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#111', border: '1px solid #ffffff10', borderRadius: '12px' }}
                    itemStyle={{ color: '#fff' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full grid grid-cols-2 gap-4 mt-6">
              {typeData.map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-sm text-gray-400">{item.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
