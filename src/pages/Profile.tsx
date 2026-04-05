import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Profile() {
  const { user, userData, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/login');
    } catch (error) {
      console.error('Logout failed', error);
    }
  };

  const handleInviteFriends = async () => {
    const inviteText = `Papara'ya katıl, harcadıkça nakit iade kazan! Benim davet kodum: ${userData?.accountNumber}`;
    const inviteUrl = window.location.origin;

    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Papara Davet',
          text: inviteText,
          url: inviteUrl,
        });
      } catch (err) {
        console.log('Error sharing:', err);
      }
    } else {
      try {
        await navigator.clipboard.writeText(`${inviteText} ${inviteUrl}`);
        alert('Davet linki kopyalandı!');
      } catch (err) {
        console.error('Clipboard error:', err);
      }
    }
  };

  const displayName = user?.displayName || 'Kullanıcı';
  const emailPrefix = user?.email ? user.email.split('@')[0] : 'kullanici';
  const isVerified = userData?.isVerified === true || userData?.isVerified === 'true';
  const balance = userData?.balance || 0;
  const accountNumber = userData?.accountNumber || '...';

  return (
    <>
      <header className="bg-[#0E0E0E] text-[#FDFF9D] font-['Inter'] text-sm font-medium tracking-tight w-full top-0 sticky z-50 flex justify-between items-center px-6 py-4 w-full">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full overflow-hidden bg-surface-container-high ring-1 ring-primary/20 flex items-center justify-center">
            {user?.photoURL ? (
              <img alt="User Profile Photo" className="w-full h-full object-cover" src={user.photoURL}/>
            ) : (
              <span className="material-symbols-outlined text-on-surface-variant">person</span>
            )}
          </div>
          <span className="text-[#FDFF9D] font-bold text-xl">Profil</span>
        </div>
        <Link to="/notifications" className="hover:bg-[#1F1F1F] transition-colors p-2 rounded-full scale-95 active:duration-150">
          <span className="material-symbols-outlined text-[#FDFF9D]">notifications</span>
        </Link>
      </header>

      <main className="px-6 pt-4 space-y-8 pb-32">
        <section className="flex flex-col items-center text-center space-y-4">
          <div className="relative">
            <div className="w-24 h-24 rounded-full overflow-hidden border-2 border-primary/30 p-1 bg-surface-container-high flex items-center justify-center">
              {user?.photoURL ? (
                <img alt="User Profile Photo" className="w-full h-full object-cover rounded-full" src={user.photoURL}/>
              ) : (
                <span className="material-symbols-outlined text-on-surface-variant text-4xl">person</span>
              )}
            </div>
            {isVerified && (
              <div className="absolute bottom-0 right-0 bg-primary rounded-full p-1 border-4 border-surface shadow-lg">
                <span className="material-symbols-outlined text-on-primary text-xs" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
              </div>
            )}
          </div>
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight">{displayName}</h1>
            <div className="flex items-center justify-center gap-2">
              <span className="text-on-surface-variant font-medium">Papara No: {accountNumber}</span>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold tracking-widest uppercase ${isVerified ? 'bg-primary/10 text-primary' : 'bg-orange-500/10 text-orange-400'}`}>
                {isVerified ? 'Onaylı Hesap' : 'Onaysız Hesap'}
              </span>
            </div>
          </div>
        </section>

        <section className="relative overflow-hidden rounded-lg bg-surface-container-low p-6 flex flex-col justify-between h-40">
          <div className="absolute inset-0 opacity-20 pointer-events-none">
            <div className="absolute -top-10 -right-10 w-40 h-40 bg-primary blur-[60px] rounded-full"></div>
          </div>
          <div className="relative z-10 flex flex-col h-full justify-between">
            <span className="text-on-surface-variant text-xs uppercase font-bold tracking-widest">Kullanılabilir Bakiye</span>
            <div className="flex items-baseline gap-2">
              <span className="text-4xl font-bold">{balance.toLocaleString('tr-TR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
              <span className="text-xl font-normal text-on-surface-variant italic">₺</span>
            </div>
            <div className="flex gap-2">
              <div className="h-1 w-full bg-surface-container-highest rounded-full overflow-hidden">
                <div className="bg-primary h-full w-3/4"></div>
              </div>
            </div>
          </div>
        </section>

        <section>
          <h2 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-4 px-2">Hesap Detayları</h2>
          <div className="bg-surface-container-low rounded-2xl overflow-hidden border border-outline-variant/10">
            <div className="p-5 border-b border-outline-variant/10 flex justify-between items-center">
              <span className="text-sm font-medium text-on-surface-variant">Hesap Türü</span>
              <span className={`text-sm font-bold ${isVerified ? 'text-primary' : 'text-orange-400'}`}>
                {isVerified ? 'Onaylı Hesap' : 'Onaysız Hesap'}
              </span>
            </div>
            <div className="p-5 flex justify-between items-center">
              <span className="text-sm font-medium text-on-surface-variant">Kayıt Tarihi</span>
              <span className="text-sm font-bold">
                {userData?.createdAt?.toDate?.()?.toLocaleDateString('tr-TR') || '15.06.2023'}
              </span>
            </div>
          </div>
        </section>

        <section className="space-y-2">
          <h2 className="text-on-surface-variant text-[10px] font-bold tracking-widest uppercase mb-4 px-2">Hesap Yönetimi</h2>
          <div className="space-y-2">
            <Link to="/qr-scanner" className="flex items-center justify-between p-4 bg-surface-container-high rounded-lg hover:bg-surface-bright transition-all cursor-pointer group active:scale-95 duration-150">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-secondary group-hover:text-primary transition-colors">
                  <span className="material-symbols-outlined">qr_code_2</span>
                </div>
                <div>
                  <p className="font-semibold text-on-surface">QR Kodum</p>
                  <p className="text-xs text-on-surface-variant">Ödeme almak için QR kodunu göster</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
            </Link>

            <Link to="/settings" className="flex items-center justify-between p-4 bg-surface-container-high rounded-lg hover:bg-surface-bright transition-all cursor-pointer group active:scale-95 duration-150">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-secondary group-hover:text-primary transition-colors">
                  <span className="material-symbols-outlined">person</span>
                </div>
                <div>
                  <p className="font-semibold text-on-surface">Kişisel Bilgiler</p>
                  <p className="text-xs text-on-surface-variant">Profil detaylarını düzenle</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
            </Link>

            <div 
              onClick={handleInviteFriends}
              className="flex items-center justify-between p-4 bg-surface-container-high rounded-lg hover:bg-surface-bright transition-all cursor-pointer group active:scale-95 duration-150"
            >
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-secondary group-hover:text-primary transition-colors">
                  <span className="material-symbols-outlined">group_add</span>
                </div>
                <div>
                  <p className="font-semibold text-on-surface">Arkadaşlarını Davet Et</p>
                  <p className="text-xs text-on-surface-variant">Davet et, birlikte kazan</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
            </div>

            <Link to="/settings" className="flex items-center justify-between p-4 bg-surface-container-high rounded-lg hover:bg-surface-bright transition-all cursor-pointer group active:scale-95 duration-150">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-secondary group-hover:text-primary transition-colors">
                  <span className="material-symbols-outlined">settings</span>
                </div>
                <div>
                  <p className="font-semibold text-on-surface">Hesap Ayarları</p>
                  <p className="text-xs text-on-surface-variant">Hesap tercihleri ve limitler</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
            </Link>

            <Link to="/privacy-settings" className="flex items-center justify-between p-4 bg-surface-container-high rounded-lg hover:bg-surface-bright transition-all cursor-pointer group active:scale-95 duration-150">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-secondary group-hover:text-primary transition-colors">
                  <span className="material-symbols-outlined">security</span>
                </div>
                <div>
                  <p className="font-semibold text-on-surface">Güvenlik</p>
                  <p className="text-xs text-on-surface-variant">Şifre ve biyometrik veriler</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
            </Link>

            <Link to="/settings" className="flex items-center justify-between p-4 bg-surface-container-high rounded-lg hover:bg-surface-bright transition-all cursor-pointer group active:scale-95 duration-150">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-secondary group-hover:text-primary transition-colors">
                  <span className="material-symbols-outlined">notifications_active</span>
                </div>
                <div>
                  <p className="font-semibold text-on-surface">Bildirimler</p>
                  <p className="text-xs text-on-surface-variant">Anlık uyarı tercihleri</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
            </Link>

            <Link to="/limits-and-permissions" className="flex items-center justify-between p-4 bg-surface-container-high rounded-lg hover:bg-surface-bright transition-all cursor-pointer group active:scale-95 duration-150">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-secondary group-hover:text-primary transition-colors">
                  <span className="material-symbols-outlined">analytics</span>
                </div>
                <div>
                  <p className="font-semibold text-on-surface">Limitler</p>
                  <p className="text-xs text-on-surface-variant">Harfama ve transfer limitleri</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
            </Link>

            {!isVerified && (
              <Link to="/verify-account" className="flex items-center justify-between p-4 bg-surface-container-high rounded-lg hover:bg-surface-bright transition-all cursor-pointer group active:scale-95 duration-150">
                <div className="flex items-center gap-4">
                  <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-secondary group-hover:text-primary transition-colors">
                    <span className="material-symbols-outlined">verified_user</span>
                  </div>
                  <div>
                    <p className="font-semibold text-on-surface">Hesabı Doğrula</p>
                    <p className="text-xs text-on-surface-variant">Limitlerini artır ve tüm özellikleri aç</p>
                  </div>
                </div>
                <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
              </Link>
            )}

            <Link to="/help-center" className="flex items-center justify-between p-4 bg-surface-container-high rounded-lg hover:bg-surface-bright transition-all cursor-pointer group active:scale-95 duration-150">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-surface-container-highest flex items-center justify-center text-secondary group-hover:text-primary transition-colors">
                  <span className="material-symbols-outlined">help</span>
                </div>
                <div>
                  <p className="font-semibold text-on-surface">Yardım Merkezi</p>
                  <p className="text-xs text-on-surface-variant">Sıkça sorulan sorular ve destek</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-on-surface-variant">chevron_right</span>
            </Link>

            <button onClick={handleLogout} className="w-full flex items-center justify-between p-4 bg-surface-container-low rounded-lg hover:bg-error/10 transition-all cursor-pointer group active:scale-95 duration-150 mt-4">
              <div className="flex items-center gap-4">
                <div className="w-10 h-10 rounded-full bg-error-container/20 flex items-center justify-center text-error">
                  <span className="material-symbols-outlined">logout</span>
                </div>
                <div className="text-left">
                  <p className="font-semibold text-error">Çıkış Yap</p>
                  <p className="text-xs text-error-dim opacity-70">Oturumu güvenle sonlandır</p>
                </div>
              </div>
              <span className="material-symbols-outlined text-error/40">chevron_right</span>
            </button>
          </div>
        </section>

        <section className="text-center pb-12">
          <p className="text-[10px] text-on-surface-variant font-bold tracking-[0.2em] uppercase">Papara v10.42.0 (Noir Edition)</p>
        </section>
      </main>
    </>
  );
}
