import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(15);
  const [registrationEnabled, setRegistrationEnabled] = useState(true);

  useEffect(() => {
    const checkSettings = async () => {
      try {
        const settingsDoc = await getDoc(doc(db, 'system', 'settings'));
        if (settingsDoc.exists()) {
          setRegistrationEnabled(settingsDoc.data().allowNewRegistrations !== false);
        }
      } catch (err) {
        console.error("Error checking settings", err);
      }
    };
    checkSettings();
  }, []);

  // Form State
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    birthDate: '',
    tcId: '',
    phoneNumber: '',
    email: '',
    password: ''
  });

  // File State (Simulated for demo, but could be base64 or storage URLs)
  const [files, setFiles] = useState({
    idFront: null as File | null,
    idBack: null as File | null,
    selfie: null as File | null,
    selfieWithId: null as File | null
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>, type: string) => {
    if (e.target.files && e.target.files[0]) {
      setFiles({ ...files, [type]: e.target.files[0] });
    }
  };

  const validateEmail = (email: string) => {
    return String(email)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      );
  };

  const handleNextStep = () => {
    if (step === 1) {
      if (!formData.firstName || !formData.lastName || !formData.tcId || !formData.email || !formData.password) {
        setError('Lütfen tüm zorunlu alanları doldurun.');
        return;
      }
      if (!validateEmail(formData.email.trim())) {
        setError('Lütfen geçerli bir e-posta adresi girin.');
        return;
      }
      setError('');
      setStep(2);
    } else if (step === 2) {
      if (!files.idFront || !files.idBack || !files.selfie || !files.selfieWithId) {
        setError('Lütfen tüm kimlik belgelerini yükleyin.');
        return;
      }
      setError('');
      setStep(3);
    }
  };

  useEffect(() => {
    let timer: any;
    if (step === 3 && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => prev - 1);
      }, 1000);
    } else if (step === 3 && countdown === 0) {
      handleFinalize();
    }
    return () => clearInterval(timer);
  }, [step, countdown]);

  const handleFinalize = async () => {
    setLoading(true);
    try {
      // In a real app, we would upload files to Firebase Storage here
      // For this demo, we'll just pass the personal data
      await register(formData.email.trim(), formData.password.trim(), {
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        birthDate: formData.birthDate,
        tcId: formData.tcId.trim(),
        phoneNumber: formData.phoneNumber.trim(),
        isVerified: true
      });
      navigate('/');
    } catch (err: any) {
      setError(err.message || 'Kayıt sırasında bir hata oluştu.');
      setStep(1);
      setCountdown(15);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-[#0E0E0E]">
      <header className="flex justify-between items-center w-full px-6 h-16 bg-[#0E0E0E] sticky top-0 z-50 border-b border-white/5">
        <div className="flex items-center gap-4">
          <button onClick={() => step > 1 ? setStep(step - 1) : navigate('/login')} className="text-white hover:bg-[#1F1F1F] transition-colors p-2 rounded-full active:scale-90">
            <span className="material-symbols-outlined">arrow_back</span>
          </button>
          <h1 className="text-xl font-black tracking-tighter text-[#FDFF9D]">PAPARA</h1>
        </div>
        <div>
          <span className="text-[10px] font-bold uppercase tracking-widest text-[#FDFF9D]/60">ADIM {step} / 3</span>
        </div>
      </header>

      <main className="flex-1 flex flex-col items-center justify-start px-6 pt-8 max-w-lg mx-auto w-full pb-12">
        {!registrationEnabled ? (
          <div className="w-full text-center space-y-4 mt-20">
            <span className="material-symbols-outlined text-6xl text-error">block</span>
            <h2 className="text-2xl font-bold text-white">Kayıtlar Kapalı</h2>
            <p className="text-on-surface-variant">Şu anda yeni kullanıcı kaydı alınmamaktadır. Lütfen daha sonra tekrar deneyin.</p>
            <button onClick={() => navigate('/login')} className="w-full bg-surface-container-high text-white py-4 rounded-xl font-bold mt-8">Giriş Yap</button>
          </div>
        ) : (
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div 
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="w-full space-y-8"
              >
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-white">Kişisel Bilgiler</h2>
                <p className="text-on-surface-variant text-sm">Hesabını oluşturmak için bilgilerini eksiksiz gir.</p>
              </div>

              {error && <div className="bg-error/10 text-error p-4 rounded-xl text-xs font-bold border border-error/20">{error}</div>}

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500 uppercase ml-1">AD</label>
                    <input name="firstName" value={formData.firstName} onChange={handleInputChange} className="w-full bg-surface-container-high rounded-xl p-4 text-white outline-none focus:ring-2 ring-primary/50 transition-all" placeholder="Adın" />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-gray-500 uppercase ml-1">SOYAD</label>
                    <input name="lastName" value={formData.lastName} onChange={handleInputChange} className="w-full bg-surface-container-high rounded-xl p-4 text-white outline-none focus:ring-2 ring-primary/50 transition-all" placeholder="Soyadın" />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase ml-1">DOĞUM TARİHİ</label>
                  <input name="birthDate" type="date" value={formData.birthDate} onChange={handleInputChange} className="w-full bg-surface-container-high rounded-xl p-4 text-white outline-none focus:ring-2 ring-primary/50 transition-all" />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase ml-1">TC KİMLİK NUMARASI</label>
                  <input name="tcId" maxLength={11} value={formData.tcId} onChange={handleInputChange} className="w-full bg-surface-container-high rounded-xl p-4 text-white outline-none focus:ring-2 ring-primary/50 transition-all" placeholder="11 haneli TC No" />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase ml-1">TELEFON NUMARASI</label>
                  <input name="phoneNumber" value={formData.phoneNumber} onChange={handleInputChange} className="w-full bg-surface-container-high rounded-xl p-4 text-white outline-none focus:ring-2 ring-primary/50 transition-all" placeholder="05xx xxx xx xx" />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase ml-1">E-POSTA ADRESİ</label>
                  <input name="email" type="email" value={formData.email} onChange={handleInputChange} className="w-full bg-surface-container-high rounded-xl p-4 text-white outline-none focus:ring-2 ring-primary/50 transition-all" placeholder="ornek@mail.com" />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-gray-500 uppercase ml-1">ŞİFRE</label>
                  <input name="password" type="password" value={formData.password} onChange={handleInputChange} className="w-full bg-surface-container-high rounded-xl p-4 text-white outline-none focus:ring-2 ring-primary/50 transition-all" placeholder="••••••••" />
                </div>
              </div>

              <button onClick={handleNextStep} className="w-full bg-primary text-on-primary py-5 rounded-2xl font-bold shadow-lg shadow-primary/20 active:scale-95 transition-all">
                Devam Et
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div 
              key="step2"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full space-y-8"
            >
              <div className="space-y-2">
                <h2 className="text-2xl font-bold text-white">Kimlik Doğrulama</h2>
                <p className="text-on-surface-variant text-sm">Güvenliğin için kimlik belgelerini yüklemen gerekiyor.</p>
              </div>

              {error && <div className="bg-error/10 text-error p-4 rounded-xl text-xs font-bold border border-error/20">{error}</div>}

              <div className="grid grid-cols-1 gap-4">
                {[
                  { id: 'idFront', label: 'Kimlik Önyüz', icon: 'badge' },
                  { id: 'idBack', label: 'Kimlik Arkayüz', icon: 'credit_card' },
                  { id: 'selfie', label: 'Selfie Fotoğrafı', icon: 'face' },
                  { id: 'selfieWithId', label: 'Kimlikle Selfie', icon: 'account_box' }
                ].map((item) => (
                  <div key={item.id} className="relative">
                    <input 
                      type="file" 
                      id={item.id} 
                      className="hidden" 
                      accept="image/*" 
                      onChange={(e) => handleFileChange(e, item.id)} 
                    />
                    <label 
                      htmlFor={item.id}
                      className={`flex items-center justify-between p-5 rounded-2xl border-2 border-dashed transition-all cursor-pointer ${
                        (files as any)[item.id] ? 'border-primary bg-primary/5' : 'border-white/10 hover:border-white/20'
                      }`}
                    >
                      <div className="flex items-center gap-4">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          (files as any)[item.id] ? 'bg-primary text-on-primary' : 'bg-white/5 text-gray-400'
                        }`}>
                          <span className="material-symbols-outlined">{item.icon}</span>
                        </div>
                        <span className="font-bold text-sm">{(files as any)[item.id] ? (files as any)[item.id].name : item.label}</span>
                      </div>
                      {(files as any)[item.id] ? (
                        <span className="material-symbols-outlined text-primary">check_circle</span>
                      ) : (
                        <span className="material-symbols-outlined text-gray-600">add_a_photo</span>
                      )}
                    </label>
                  </div>
                ))}
              </div>

              <button onClick={handleNextStep} className="w-full bg-primary text-on-primary py-5 rounded-2xl font-bold shadow-lg shadow-primary/20 active:scale-95 transition-all">
                Doğrulamayı Başlat
              </button>
            </motion.div>
          )}

          {step === 3 && (
            <motion.div 
              key="step3"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full flex flex-col items-center justify-center py-12 text-center space-y-8"
            >
              <div className="relative">
                <div className="w-32 h-32 border-4 border-primary/20 rounded-full"></div>
                <div className="absolute inset-0 w-32 h-32 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-2xl font-black text-primary">{countdown}</span>
                </div>
              </div>

              <div className="space-y-3">
                <h2 className="text-2xl font-bold text-white">Doğrulama Yapılıyor</h2>
                <p className="text-on-surface-variant text-sm px-8">
                  Bilgilerin kontrol ediliyor. Lütfen sayfayı kapatma, işlem 15-20 saniye sürebilir.
                </p>
              </div>

              <div className="w-full max-w-xs bg-white/5 h-1.5 rounded-full overflow-hidden">
                <motion.div 
                  initial={{ width: 0 }}
                  animate={{ width: '100%' }}
                  transition={{ duration: 15, ease: "linear" }}
                  className="h-full bg-primary"
                />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
        )}
      </main>
    </div>
  );
}
