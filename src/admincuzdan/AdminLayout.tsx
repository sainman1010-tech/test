import React, { useState } from 'react';
import { Link, useLocation, useNavigate, Outlet } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Users, 
  ArrowLeftRight, 
  Bell, 
  Settings, 
  LogOut, 
  Menu, 
  X, 
  ShieldCheck,
  Search,
  ChevronRight,
  BadgeCheck,
  MessageSquare,
  CreditCard,
  BarChart3,
  Gift,
  Landmark,
  Sliders,
  Activity,
  Gamepad2,
  Heart,
  Briefcase,
  HelpCircle
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

export default function AdminLayout() {
  const { logout: firebaseLogout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const adminUsername = localStorage.getItem('admin_username') || 'Admin';

  const menuItems = [
    { path: '/admin', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/admin/users', icon: Users, label: 'Kullanıcılar' },
    { path: '/admin/verifications', icon: BadgeCheck, label: 'Doğrulamalar' },
    { path: '/admin/transactions', icon: ArrowLeftRight, label: 'İşlemler' },
    { path: '/admin/cards', icon: CreditCard, label: 'Kart Yönetimi' },
    { path: '/admin/campaigns', icon: Gift, label: 'Kampanyalar' },
    { path: '/admin/game-pins', icon: Gamepad2, label: 'Oyun Pinleri' },
    { path: '/admin/donations', icon: Heart, label: 'Bağış Kurumları' },
    { path: '/admin/bank-accounts', icon: Landmark, label: 'Banka Hesapları' },
    { path: '/admin/fees-limits', icon: Sliders, label: 'Limit & Komisyon' },
    { path: '/admin/support', icon: MessageSquare, label: 'Destek' },
    { path: '/admin/notifications', icon: Bell, label: 'Bildirimler' },
    { path: '/admin/reports', icon: BarChart3, label: 'Raporlar' },
    { path: '/admin/services', icon: Briefcase, label: 'Hizmet Yönetimi' },
    { path: '/admin/help', icon: HelpCircle, label: 'Yardım Merkezi' },
    { path: '/admin/audit-logs', icon: Activity, label: 'Sistem Kayıtları' },
    { path: '/admin/settings', icon: Settings, label: 'Sistem Ayarları' },
  ];

  const handleLogout = async () => {
    localStorage.removeItem('admin_session');
    localStorage.removeItem('admin_username');
    // Also logout from firebase if logged in, to be safe
    try {
      await firebaseLogout();
    } catch (e) {}
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-[#0A0A0A] text-white flex overflow-hidden">
      {/* Sidebar */}
      <motion.aside 
        initial={false}
        animate={{ width: isSidebarOpen ? 280 : 80 }}
        className="bg-[#111111] border-r border-white/5 flex flex-col z-50 relative"
      >
        <div className="p-6 flex items-center justify-between">
          <Link to="/admin" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-[#FDFF9D] rounded-xl flex items-center justify-center">
              <ShieldCheck className="text-black" size={24} />
            </div>
            {isSidebarOpen && (
              <span className="font-bold text-xl tracking-tight">Admin<span className="text-[#FDFF9D]">Panel</span></span>
            )}
          </Link>
          <button 
            onClick={() => setIsSidebarOpen(!isSidebarOpen)}
            className="p-2 hover:bg-white/5 rounded-lg transition-colors lg:flex hidden"
          >
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="flex-1 px-4 py-4 space-y-2">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-4 p-4 rounded-2xl transition-all group ${
                  isActive 
                    ? 'bg-[#FDFF9D] text-black' 
                    : 'hover:bg-white/5 text-gray-400 hover:text-white'
                }`}
              >
                <item.icon size={22} className={isActive ? 'text-black' : 'group-hover:scale-110 transition-transform'} />
                {isSidebarOpen && <span className="font-medium">{item.label}</span>}
                {isActive && isSidebarOpen && <ChevronRight size={16} className="ml-auto" />}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 border-t border-white/5">
          <div className={`flex items-center gap-3 p-4 rounded-2xl bg-white/5 mb-4 ${!isSidebarOpen && 'justify-center'}`}>
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-[#FDFF9D] to-[#E2E48C] flex items-center justify-center text-black font-bold">
              {adminUsername.charAt(0).toUpperCase()}
            </div>
            {isSidebarOpen && (
              <div className="flex flex-col overflow-hidden">
                <span className="font-medium truncate">{adminUsername}</span>
                <span className="text-xs text-gray-500 truncate">Süper Admin</span>
              </div>
            )}
          </div>
          <button 
            onClick={handleLogout}
            className={`w-full flex items-center gap-4 p-4 rounded-2xl text-red-400 hover:bg-red-400/10 transition-all ${!isSidebarOpen && 'justify-center'}`}
          >
            <LogOut size={22} />
            {isSidebarOpen && <span className="font-medium">Çıkış Yap</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-20 bg-[#111111]/50 backdrop-blur-xl border-bottom border-white/5 px-8 flex items-center justify-between z-40">
          <div className="flex items-center gap-4 bg-white/5 px-4 py-2 rounded-2xl border border-white/5 w-96">
            <Search size={18} className="text-gray-500" />
            <input 
              type="text" 
              placeholder="Kullanıcı, işlem veya bildirim ara..." 
              className="bg-transparent border-none outline-none text-sm w-full placeholder:text-gray-500"
            />
          </div>

          <div className="flex items-center gap-4">
            <button className="p-3 bg-white/5 hover:bg-white/10 rounded-2xl transition-colors relative">
              <Bell size={20} />
              <span className="absolute top-3 right-3 w-2 h-2 bg-red-500 rounded-full border-2 border-[#111111]"></span>
            </button>
            <div className="h-10 w-[1px] bg-white/10 mx-2"></div>
            <div className="flex flex-col items-end">
              <span className="text-xs text-gray-500">Sistem Durumu</span>
              <span className="text-xs text-green-400 flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse"></span>
                Aktif
              </span>
            </div>
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8 custom-scrollbar">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
