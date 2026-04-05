import { useNavigate } from 'react-router-dom';
import { useState, useRef, useEffect } from 'react';
import { db, auth } from '../firebase';
import { collection, addDoc, serverTimestamp, doc, setDoc } from 'firebase/firestore';

export default function VerifyAccount() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [idInfo, setIdInfo] = useState({
    tcNo: '',
    birthDate: '',
    serialNo: ''
  });

  useEffect(() => {
    if (step === 3) {
      setupCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [step]);

  const setupCamera = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      console.error('Camera API not supported');
      setHasPermission(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setHasPermission(true);
    } catch (err) {
      console.error('Camera error:', err);
      setHasPermission(false);
    }
  };

  const stopCamera = () => {
    if (videoRef.current && videoRef.current.srcObject) {
      const tracks = (videoRef.current.srcObject as MediaStream).getTracks();
      tracks.forEach(track => track.stop());
      videoRef.current.srcObject = null;
    }
  };

  const handleNext = async () => {
    if (step === 3) {
      // Final step before completion
      setLoading(true);
      try {
        const user = auth.currentUser;
        if (user) {
          await setDoc(doc(db, 'verification_requests', user.uid), {
            userId: user.uid,
            userEmail: user.email || 'Bilinmeyen Kullanıcı',
            idInfo: idInfo,
            status: 'pending',
            createdAt: serverTimestamp()
          });
        }
        setStep(4);
      } catch (error) {
        console.error("Verification save error:", error);
        alert("Bir hata oluştu, lütfen tekrar deneyin.");
      } finally {
        setLoading(false);
      }
    } else if (step < 4) {
      setStep(step + 1);
    } else {
      navigate('/profile');
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">close</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">Hesabı Doğrula</h1>
          </div>
        </div>
      </header>

      <main className="px-6 py-12 max-w-md mx-auto w-full flex flex-col items-center text-center">
        <div className="flex gap-2 mb-12">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className={`h-1.5 w-12 rounded-full transition-all ${i <= step ? 'bg-primary' : 'bg-surface-container-highest'}`}></div>
          ))}
        </div>

        {step === 1 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-8 mx-auto">
              <span className="material-symbols-outlined text-5xl">badge</span>
            </div>
            <h2 className="text-2xl font-bold mb-4">Kimlik Bilgilerini Doğrula</h2>
            <p className="text-on-surface-variant leading-relaxed mb-12">
              Papara'nın tüm özelliklerini kullanabilmek için kimlik bilgilerini doğrulaman gerekiyor.
            </p>
            <button onClick={handleNext} className="w-full bg-primary text-on-primary py-4 rounded-2xl font-bold text-base shadow-lg shadow-primary/20 active:scale-95 transition-transform">
              Başla
            </button>
          </div>
        )}

        {step === 2 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 w-full text-left">
            <h2 className="text-2xl font-bold mb-6 text-center">Kimlik Bilgileri</h2>
            <div className="space-y-4 mb-12">
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant ml-1">T.C. Kimlik No</label>
                <input 
                  type="text" 
                  placeholder="11 Haneli T.C. No" 
                  value={idInfo.tcNo}
                  onChange={(e) => setIdInfo({...idInfo, tcNo: e.target.value})}
                  className="w-full bg-surface-container-high border-none rounded-2xl py-4 px-6 text-on-surface placeholder:text-on-surface-variant outline-none focus:ring-1 focus:ring-primary/20 transition-all"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant ml-1">Doğum Tarihi</label>
                <input 
                  type="date" 
                  value={idInfo.birthDate}
                  onChange={(e) => setIdInfo({...idInfo, birthDate: e.target.value})}
                  className="w-full bg-surface-container-high border-none rounded-2xl py-4 px-6 text-on-surface placeholder:text-on-surface-variant outline-none focus:ring-1 focus:ring-primary/20 transition-all"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-widest text-on-surface-variant ml-1">Seri No</label>
                <input 
                  type="text" 
                  placeholder="Kimlik Seri No" 
                  value={idInfo.serialNo}
                  onChange={(e) => setIdInfo({...idInfo, serialNo: e.target.value})}
                  className="w-full bg-surface-container-high border-none rounded-2xl py-4 px-6 text-on-surface placeholder:text-on-surface-variant outline-none focus:ring-1 focus:ring-primary/20 transition-all"
                />
              </div>
            </div>
            <button 
              onClick={handleNext}
              disabled={!idInfo.tcNo || !idInfo.birthDate || !idInfo.serialNo}
              className="w-full bg-primary text-on-primary py-4 rounded-2xl font-bold text-base shadow-lg shadow-primary/20 active:scale-95 transition-transform disabled:opacity-50 disabled:grayscale"
            >
              Devam Et
            </button>
          </div>
        )}

        {step === 3 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 w-full">
            <div className="w-48 h-48 rounded-full overflow-hidden border-4 border-primary/20 mb-8 mx-auto relative bg-surface-container-highest">
              {hasPermission === false ? (
                <div className="w-full h-full flex items-center justify-center text-error">
                  <span className="material-symbols-outlined text-4xl">videocam_off</span>
                </div>
              ) : (
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  muted
                  className="w-full h-full object-cover scale-x-[-1]"
                />
              )}
              <div className="absolute inset-0 border-[12px] border-surface rounded-full"></div>
            </div>
            <h2 className="text-2xl font-bold mb-4">Selfie Doğrulaması</h2>
            <p className="text-on-surface-variant leading-relaxed mb-12">
              Lütfen yüzünü dairenin içine ortala ve kameraya bak.
            </p>
            <button onClick={handleNext} className="w-full bg-primary text-on-primary py-4 rounded-2xl font-bold text-base shadow-lg shadow-primary/20 active:scale-95 transition-transform">
              Fotoğrafı Çek
            </button>
          </div>
        )}

        {step === 4 && (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
            <div className="w-24 h-24 bg-primary/10 rounded-full flex items-center justify-center text-primary mb-8 mx-auto">
              <span className="material-symbols-outlined text-5xl">verified</span>
            </div>
            <h2 className="text-2xl font-bold mb-4">İşlem Tamam!</h2>
            <p className="text-on-surface-variant leading-relaxed mb-12">
              Bilgilerin incelenmek üzere alındı. Kısa süre içinde hesabın onaylanacaktır.
            </p>
            <button onClick={handleNext} className="w-full bg-primary text-on-primary py-4 rounded-2xl font-bold text-base shadow-lg shadow-primary/20 active:scale-95 transition-transform">
              Profile Dön
            </button>
          </div>
        )}
      </main>
    </div>
  );
}
