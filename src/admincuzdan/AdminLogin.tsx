import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Lock, User, ArrowRight, AlertCircle } from 'lucide-react';
import { motion } from 'framer-motion';
import { auth, db } from '../firebase';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';

export default function AdminLogin() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (localStorage.getItem('admin_session') === 'true') {
      navigate('/admin');
    }
  }, [navigate]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    // Hardcoded credentials as requested
    if (username === 'admincuzdan' && password === '123456789') {
      try {
        // Map username to an internal email for Firebase Auth
        const adminEmail = 'admin@cuzan.com';
        
        try {
          // Try to sign in
          const userCredential = await signInWithEmailAndPassword(auth, adminEmail, password);
          // Ensure admin role in Firestore
          await setDoc(doc(db, 'users', userCredential.user.uid), {
            uid: userCredential.user.uid,
            email: adminEmail,
            displayName: 'Süper Admin',
            role: 'admin',
            isVerified: true
          }, { merge: true });
        } catch (signInError: any) {
          // If user doesn't exist, create it (bootstrap)
          if (signInError.code === 'auth/user-not-found' || signInError.code === 'auth/invalid-credential') {
            try {
              const userCredential = await createUserWithEmailAndPassword(auth, adminEmail, password);
              // Set admin role in Firestore
              await setDoc(doc(db, 'users', userCredential.user.uid), {
                uid: userCredential.user.uid,
                email: adminEmail,
                displayName: 'Süper Admin',
                role: 'admin',
                balance: 0,
                createdAt: serverTimestamp(),
                isVerified: true
              });
            } catch (createError) {
              throw new Error('Admin hesabı oluşturulamadı.');
            }
          } else {
            throw signInError;
          }
        }

        localStorage.setItem('admin_session', 'true');
        localStorage.setItem('admin_username', username);
        navigate('/admin');
      } catch (err: any) {
        console.error('Login error:', err);
        setError('Giriş başarısız: ' + (err.message || 'Bilinmeyen hata'));
      } finally {
        setLoading(false);
      }
    } else {
      setError('Geçersiz kullanıcı adı veya şifre.');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#050505] flex items-center justify-center p-6 font-sans">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-[#FDFF9D]/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-[#FDFF9D]/5 rounded-full blur-[120px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-md"
      >
        <div className="text-center mb-10">
          <div className="inline-flex items-center justify-center w-20 h-20 bg-[#FDFF9D] rounded-[28px] mb-6 shadow-[0_0_40px_rgba(253,255,157,0.2)]">
            <ShieldCheck className="text-black" size={40} />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2 tracking-tight">Admin Girişi</h1>
          <p className="text-gray-500">Cuzan Yönetim Paneli</p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Kullanıcı Adı</label>
            <div className="relative group">
              <User className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-[#FDFF9D] transition-colors" size={20} />
              <input 
                type="text" 
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admincuzdan"
                className="w-full bg-white/5 border border-white/10 rounded-3xl py-5 pl-14 pr-6 outline-none focus:border-[#FDFF9D]/50 focus:bg-white/[0.08] transition-all text-white font-medium"
                required
              />
            </div>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Şifre</label>
            <div className="relative group">
              <Lock className="absolute left-5 top-1/2 -translate-y-1/2 text-gray-500 group-focus-within:text-[#FDFF9D] transition-colors" size={20} />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-white/5 border border-white/10 rounded-3xl py-5 pl-14 pr-6 outline-none focus:border-[#FDFF9D]/50 focus:bg-white/[0.08] transition-all text-white font-medium"
                required
              />
            </div>
          </div>

          {error && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-3 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-400 text-sm font-medium"
            >
              <AlertCircle size={18} />
              {error}
            </motion.div>
          )}

          <button 
            type="submit"
            disabled={loading}
            className="w-full py-5 bg-[#FDFF9D] text-black rounded-[32px] font-bold text-lg flex items-center justify-center gap-3 hover:scale-[1.02] active:scale-95 transition-all shadow-[0_10px_30px_rgba(253,255,157,0.15)] disabled:opacity-50"
          >
            {loading ? (
              <div className="w-6 h-6 border-3 border-black border-t-transparent rounded-full animate-spin" />
            ) : (
              <>Giriş Yap <ArrowRight size={22} /></>
            )}
          </button>
        </form>

        <div className="mt-12 text-center">
          <p className="text-gray-600 text-sm">
            © 2026 Cuzan Admin Panel. Tüm hakları saklıdır.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
