import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useState } from 'react';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Lütfen e-posta ve şifrenizi girin.');
      return;
    }

    setLoading(true);
    try {
      setError('');
      await login(email.trim(), password);
      navigate('/');
    } catch (err: any) {
      setError('Giriş başarısız. Lütfen bilgilerinizi kontrol edin.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen relative overflow-hidden bg-[#0E0E0E]">
      <div className="absolute top-[-20%] right-[-10%] w-[80%] h-[80%] bg-[radial-gradient(circle,rgba(253,255,157,0.08)_0%,rgba(0,0,0,0)_70%)] z-0 blur-[100px]"></div>
      
      <header className="bg-[#0E0E0E] flex justify-between items-center w-full px-6 h-16 z-10 border-b border-white/5">
        <div className="flex items-center gap-4">
          <Link to="/" className="text-white hover:bg-[#1F1F1F] transition-colors p-2 rounded-full active:scale-90">
            <span className="material-symbols-outlined">arrow_back</span>
          </Link>
        </div>
        <div className="text-xl font-black tracking-tighter text-[#FDFF9D]">PAPARA</div>
        <div className="w-10"></div>
      </header>

      <main className="flex-1 flex flex-col justify-center items-center px-6 pb-12 z-10 max-w-md mx-auto w-full">
        <div className="w-full mb-10 text-center">
          <h1 className="font-headline font-bold text-3xl tracking-tight mb-2 text-white">Hoş Geldin</h1>
          <p className="text-on-surface-variant font-body text-sm">Finansal özgürlüğüne bir adım kaldı.</p>
        </div>

        {error && (
          <div className="w-full bg-error/10 text-error p-4 rounded-xl text-xs font-bold border border-error/20 mb-6 text-center">
            {error}
          </div>
        )}

        <form className="w-full space-y-6" onSubmit={handleLogin}>
          <div className="space-y-4">
            <div className="relative group">
              <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2 ml-1">E-Posta Adresi</label>
              <input 
                className="w-full bg-surface-container-highest border-none rounded-xl py-4 px-5 text-white placeholder:text-gray-600 focus:ring-2 focus:ring-[#FDFF9D]/20 transition-all outline-none" 
                placeholder="isim@mail.com" 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div className="relative group">
              <label className="block text-[10px] font-bold uppercase tracking-widest text-gray-500 mb-2 ml-1">Şifre</label>
              <div className="relative">
                <input 
                  className="w-full bg-surface-container-highest border-none rounded-xl py-4 px-5 text-white placeholder:text-gray-600 focus:ring-2 focus:ring-[#FDFF9D]/20 transition-all outline-none" 
                  placeholder="••••••••" 
                  type="password" 
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
            </div>
          </div>

          <div className="flex justify-end">
            <button className="text-xs font-bold text-[#FDFF9D] hover:opacity-80 transition-opacity uppercase tracking-widest" type="button">
              Şifremi Unuttum
            </button>
          </div>

          <div className="pt-4 space-y-4">
            <button 
              className="w-full bg-primary text-on-primary font-bold py-5 rounded-2xl shadow-lg shadow-primary/20 hover:opacity-90 active:scale-95 transition-all text-lg disabled:opacity-50" 
              type="submit"
              disabled={loading}
            >
              {loading ? 'Giriş Yapılıyor...' : 'Giriş Yap'}
            </button>
          </div>
        </form>

        <div className="mt-auto pt-10 text-center">
          <p className="text-on-surface-variant text-sm">
            Henüz hesabın yok mu? 
            <Link className="text-[#FDFF9D] font-bold ml-1" to="/register">Kaydol</Link>
          </p>
        </div>
      </main>

      <div className="p-8 hidden md:block fixed right-0 top-0 h-full w-1/2 z-0 overflow-hidden">
        <div className="h-full w-full rounded-lg overflow-hidden relative">
          <img className="w-full h-full object-cover grayscale opacity-50 contrast-125" alt="Modern abstract" src="https://lh3.googleusercontent.com/aida-public/AB6AXuAw0b2_Dd2BDjS8V6EeEBmUN2s_YQtQStVP5UmrrEDnrmLi3UuFJ2fPSOVPub_jSke01ktZWICVL3-NHto1N8-9z6TtV56SS0opEiu2Q4lwcqD3JJrP1GkJWTF6NWCbtZR8G5j12-1ZPd2mSKsnTwp3QoSmeZjt5ifWhMUtjJMbqeKIRzWp3--1yLwvD2rAQCFucuWE7cpEYi8vdIGO-KD5nI6nWiZAQOhOu9jpn_0Puj-ZKish1eF11DD87zr5-vRjvTGKriY0KmbR"/>
          <div className="absolute inset-0 bg-gradient-to-r from-surface via-transparent to-transparent"></div>
          <div className="absolute bottom-12 left-12 max-w-sm">
            <div className="h-12 w-12 bg-[#FDFF9D] rounded-xl flex items-center justify-center mb-6">
              <span className="material-symbols-outlined text-[#464700]" style={{ fontVariationSettings: "'FILL' 1" }}>security</span>
            </div>
            <h2 className="text-4xl font-black tracking-tight leading-tight mb-4">Yeni Nesil Finans Deneyimi</h2>
            <p className="text-on-surface-variant/80 text-lg">Hızlı, ücretsiz ve sınır tanımaz. Milyonlarca kullanıcıya katıl.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
