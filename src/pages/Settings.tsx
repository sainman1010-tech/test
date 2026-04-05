import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useState } from 'react';
import { updateProfile } from 'firebase/auth';
import { doc, updateDoc } from 'firebase/firestore';
import { db } from '../firebase';

export default function Settings() {
  const navigate = useNavigate();
  const { user, userData, logout } = useAuth();
  const [editingName, setEditingName] = useState(false);
  const [newName, setNewName] = useState(user?.displayName || '');
  const [loading, setLoading] = useState(false);

  const displayName = user?.displayName || 'Kullanıcı';
  const email = user?.email || 'isim@mail.com';

  const handleUpdateName = async () => {
    if (!user || !newName.trim() || newName === displayName) {
      setEditingName(false);
      return;
    }

    setLoading(true);
    try {
      // Update Auth Profile
      await updateProfile(user, { displayName: newName });
      
      // Update Firestore User Doc
      const userRef = doc(db, 'users', user.uid);
      await updateDoc(userRef, { displayName: newName });
      
      setEditingName(false);
    } catch (error) {
      console.error('Error updating name:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col pb-12">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">Hesap Ayarları</h1>
          </div>
        </div>
      </header>

      <main className="flex-grow px-4 pt-6 max-w-2xl mx-auto w-full space-y-6">
        <section>
          <h2 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-3 px-2">Profil Bilgileri</h2>
          <div className="bg-surface-container-low rounded-xl overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-outline-variant/10 cursor-pointer hover:bg-surface-container-high transition-colors">
              <div className="flex-grow">
                <p className="text-xs text-on-surface-variant mb-1">Ad Soyad</p>
                {editingName ? (
                  <div className="flex items-center gap-2">
                    <input 
                      type="text" 
                      value={newName} 
                      onChange={(e) => setNewName(e.target.value)}
                      className="bg-surface-container-highest border-none rounded px-2 py-1 text-sm font-bold w-full outline-none focus:ring-1 focus:ring-primary/20"
                      autoFocus
                    />
                    <button 
                      onClick={handleUpdateName} 
                      disabled={loading}
                      className="text-primary text-xs font-bold"
                    >
                      {loading ? '...' : 'Kaydet'}
                    </button>
                  </div>
                ) : (
                  <p className="font-bold text-sm">{displayName}</p>
                )}
              </div>
              {!editingName && (
                <button onClick={() => setEditingName(true)}>
                  <span className="material-symbols-outlined text-on-surface-variant text-sm">edit</span>
                </button>
              )}
            </div>
            <div className="flex items-center justify-between p-4 border-b border-outline-variant/10 cursor-pointer hover:bg-surface-container-high transition-colors">
              <div>
                <p className="text-xs text-on-surface-variant mb-1">E-posta</p>
                <p className="font-bold text-sm">{email}</p>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant text-sm opacity-50">lock</span>
            </div>
            <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-surface-container-high transition-colors">
              <div>
                <p className="text-xs text-on-surface-variant mb-1">Telefon Numarası</p>
                <p className="font-bold text-sm">+90 532 *** ** 42</p>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant text-sm">edit</span>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-3 px-2">Güvenlik ve Gizlilik</h2>
          <div className="bg-surface-container-low rounded-xl overflow-hidden">
            <div 
              onClick={() => navigate('/security-center')}
              className="flex items-center justify-between p-4 border-b border-outline-variant/10 cursor-pointer hover:bg-surface-container-high transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-on-surface-variant">verified_user</span>
                <p className="font-bold text-sm">Güvenlik Merkezi</p>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
            </div>
            <div 
              onClick={() => navigate('/privacy-settings')}
              className="flex items-center justify-between p-4 border-b border-outline-variant/10 cursor-pointer hover:bg-surface-container-high transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-on-surface-variant">security</span>
                <p className="font-bold text-sm">Gizlilik Ayarları</p>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
            </div>
            <div 
              onClick={() => navigate('/limits-and-permissions')}
              className="flex items-center justify-between p-4 border-b border-outline-variant/10 cursor-pointer hover:bg-surface-container-high transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-on-surface-variant">trending_up</span>
                <p className="font-bold text-sm">Limitler ve Yetkiler</p>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
            </div>
            <div className="flex items-center justify-between p-4 border-b border-outline-variant/10 cursor-pointer hover:bg-surface-container-high transition-colors">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-on-surface-variant">lock</span>
                <p className="font-bold text-sm">Şifre Değiştir</p>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
            </div>
            <div className="flex items-center justify-between p-4 border-b border-outline-variant/10 cursor-pointer hover:bg-surface-container-high transition-colors">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-on-surface-variant">fingerprint</span>
                <p className="font-bold text-sm">Biyometrik Giriş</p>
              </div>
              <div className="w-10 h-6 bg-primary rounded-full relative">
                <div className="absolute right-1 top-1 w-4 h-4 bg-on-primary rounded-full"></div>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-surface-container-high transition-colors">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-on-surface-variant">devices</span>
                <p className="font-bold text-sm">Kayıtlı Cihazlar</p>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-3 px-2">Uygulama Tercihleri</h2>
          <div className="bg-surface-container-low rounded-xl overflow-hidden">
            <div className="flex items-center justify-between p-4 border-b border-outline-variant/10 cursor-pointer hover:bg-surface-container-high transition-colors">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-on-surface-variant">dark_mode</span>
                <p className="font-bold text-sm">Tema</p>
              </div>
              <div className="flex items-center gap-1 text-on-surface-variant">
                <span className="text-xs font-medium">Karanlık</span>
                <span className="material-symbols-outlined text-sm">chevron_right</span>
              </div>
            </div>
            <div className="flex items-center justify-between p-4 cursor-pointer hover:bg-surface-container-high transition-colors">
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-on-surface-variant">language</span>
                <p className="font-bold text-sm">Dil</p>
              </div>
              <div className="flex items-center gap-1 text-on-surface-variant">
                <span className="text-xs font-medium">Türkçe</span>
                <span className="material-symbols-outlined text-sm">chevron_right</span>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-3 px-2">Destek</h2>
          <div className="bg-surface-container-low rounded-xl overflow-hidden">
            <div 
              onClick={() => navigate('/help-center')}
              className="flex items-center justify-between p-4 border-b border-outline-variant/10 cursor-pointer hover:bg-surface-container-high transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-on-surface-variant">help</span>
                <p className="font-bold text-sm">Yardım Merkezi</p>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
            </div>
            <div 
              onClick={() => navigate('/support-chat')}
              className="flex items-center justify-between p-4 cursor-pointer hover:bg-surface-container-high transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="material-symbols-outlined text-on-surface-variant">chat</span>
                <p className="font-bold text-sm">Canlı Destek</p>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
            </div>
          </div>
        </section>

        <div className="pt-6 space-y-3">
          <button 
            onClick={() => logout()}
            className="w-full py-4 rounded-xl font-bold text-on-surface bg-surface-container-high hover:bg-surface-container-highest transition-colors active:scale-[0.98]"
          >
            Oturumu Kapat
          </button>
          <button className="w-full py-4 rounded-xl font-bold text-error border border-error/20 hover:bg-error/10 transition-colors active:scale-[0.98]">
            Hesabı Kapat
          </button>
        </div>
      </main>
    </div>
  );
}
