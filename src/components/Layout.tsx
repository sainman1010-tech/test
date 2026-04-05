import { Outlet, NavLink } from 'react-router-dom';
import { cn } from '../lib/utils';

export default function Layout() {
  return (
    <div className="flex flex-col min-h-screen">
      <div className="flex-1">
        <Outlet />
      </div>
      
      {/* BottomNavBar */}
      <nav className="fixed bottom-0 left-0 w-full flex justify-around items-center pt-3 pb-8 px-4 bg-[#1F1F1F]/80 backdrop-blur-xl rounded-t-[3rem] z-50 shadow-[0_-4px_40px_rgba(255,255,255,0.04)]">
        <NavLink to="/" className={({ isActive }) => cn("flex flex-col items-center justify-center transition-all active:duration-200", isActive ? "text-[#FDFF9D] scale-110" : "text-[#E4E2E4] opacity-60 hover:opacity-100 scale-90")}>
          {({ isActive }) => (
            <>
              <span className="material-symbols-outlined mb-1" style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}>home</span>
              <span className="font-['Inter'] text-[10px] uppercase font-bold tracking-widest">Ana Sayfa</span>
            </>
          )}
        </NavLink>
        
        <NavLink to="/transactions" className={({ isActive }) => cn("flex flex-col items-center justify-center transition-all active:duration-200", isActive ? "text-[#FDFF9D] scale-110" : "text-[#E4E2E4] opacity-60 hover:opacity-100 scale-90")}>
          {({ isActive }) => (
            <>
              <span className="material-symbols-outlined mb-1" style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}>swap_horiz</span>
              <span className="font-['Inter'] text-[10px] uppercase font-bold tracking-widest">İşlemler</span>
            </>
          )}
        </NavLink>
        
        <NavLink to="/cards" className={({ isActive }) => cn("flex flex-col items-center justify-center transition-all active:duration-200", isActive ? "text-[#FDFF9D] scale-110" : "text-[#E4E2E4] opacity-60 hover:opacity-100 scale-90")}>
          {({ isActive }) => (
            <>
              <span className="material-symbols-outlined mb-1" style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}>credit_card</span>
              <span className="font-['Inter'] text-[10px] uppercase font-bold tracking-widest">Papara Card</span>
            </>
          )}
        </NavLink>
        
        <NavLink to="/payments" className={({ isActive }) => cn("flex flex-col items-center justify-center transition-all active:duration-200", isActive ? "text-[#FDFF9D] scale-110" : "text-[#E4E2E4] opacity-60 hover:opacity-100 scale-90")}>
          {({ isActive }) => (
            <>
              <span className="material-symbols-outlined mb-1" style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}>payments</span>
              <span className="font-['Inter'] text-[10px] uppercase font-bold tracking-widest">Ödemeler</span>
            </>
          )}
        </NavLink>
        
        <NavLink to="/profile" className={({ isActive }) => cn("flex flex-col items-center justify-center transition-all active:duration-200", isActive ? "text-[#FDFF9D] scale-110" : "text-[#E4E2E4] opacity-60 hover:opacity-100 scale-90")}>
          {({ isActive }) => (
            <>
              <span className="material-symbols-outlined mb-1" style={isActive ? { fontVariationSettings: "'FILL' 1" } : {}}>person</span>
              <span className="font-['Inter'] text-[10px] uppercase font-bold tracking-widest">Profil</span>
            </>
          )}
        </NavLink>
      </nav>
    </div>
  );
}
