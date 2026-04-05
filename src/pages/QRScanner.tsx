import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect, useRef } from 'react';
import { collection, query, where, getDocs, limit } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../contexts/AuthContext';

export default function QRScanner() {
  const navigate = useNavigate();
  const { user, userData } = useAuth();
  const [activeTab, setActiveTab] = useState<'scan' | 'my-qr'>('scan');
  const [scanning, setScanning] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);

  useEffect(() => {
    if (activeTab === 'scan') {
      setupCamera();
    } else {
      stopCamera();
    }

    return () => stopCamera();
  }, [activeTab]);

  const setupCamera = async () => {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      console.error('Camera API not supported');
      setHasPermission(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment' } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      setHasPermission(true);
    } catch (err) {
      console.error('Camera access denied:', err);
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

  const handleMockScan = async () => {
    if (!user) return;
    setScanning(true);
    
    try {
      // Simulate a delay for scanning
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Find a random user (not the current user) to simulate a scan
      const usersRef = collection(db, 'users');
      const q = query(usersRef, where('uid', '!=', user.uid), limit(1));
      const querySnapshot = await getDocs(q);
      
      if (!querySnapshot.empty) {
        const recipientDoc = querySnapshot.docs[0];
        const recipientData = recipientDoc.data();
        
        navigate('/amount-entry', { 
          state: { 
            type: 'send', 
            recipient: {
              uid: recipientDoc.id,
              displayName: recipientData.displayName,
              accountNumber: recipientData.accountNumber,
              photoURL: recipientData.photoURL
            }
          } 
        });
      } else {
        alert("QR kod okunamadı veya kullanıcı bulunamadı.");
      }
    } catch (error) {
      console.error("Scan error:", error);
    } finally {
      setScanning(false);
    }
  };

  const qrHistory = [
    { id: '1', name: 'Kahve Dünyası', amount: '120,00 ₺', date: 'Bugün, 12:45' },
    { id: '2', name: 'Migros Jet', amount: '450,50 ₺', date: 'Dün, 18:20' },
  ];

  return (
    <div className="bg-black text-white min-h-screen flex flex-col relative overflow-hidden">
      {/* Real Camera Feed */}
      {activeTab === 'scan' && (
        <div className="absolute inset-0 z-0">
          {hasPermission === false ? (
            <div className="w-full h-full flex flex-col items-center justify-center text-white p-6 text-center bg-surface">
              <span className="material-symbols-outlined text-6xl mb-4 text-error">videocam_off</span>
              <h2 className="text-xl font-bold mb-2">Kamera Erişimi Engellendi</h2>
              <p className="text-sm opacity-60">QR kod taramak için kamera izni vermen gerekiyor.</p>
            </div>
          ) : (
            <video 
              ref={videoRef} 
              autoPlay 
              playsInline 
              muted
              className="w-full h-full object-cover opacity-60"
            />
          )}
          <div className="absolute inset-0 bg-black/60"></div>
        </div>
      )}

      <header className="w-full top-0 sticky z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full bg-black/40 backdrop-blur-md hover:bg-black/60 transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-white">close</span>
            </button>
          </div>
          <div className="flex bg-white/10 backdrop-blur-md rounded-full p-1">
            <button 
              onClick={() => setActiveTab('scan')}
              className={`px-6 py-1.5 rounded-full text-xs font-bold transition-all ${activeTab === 'scan' ? 'bg-primary text-on-primary' : 'text-white/60'}`}
            >
              QR OKUT
            </button>
            <button 
              onClick={() => setActiveTab('my-qr')}
              className={`px-6 py-1.5 rounded-full text-xs font-bold transition-all ${activeTab === 'my-qr' ? 'bg-primary text-on-primary' : 'text-white/60'}`}
            >
              QR KODUM
            </button>
          </div>
          <button className="w-10 h-10 flex items-center justify-center rounded-full bg-black/40 backdrop-blur-md hover:bg-black/60 transition-colors active:scale-95 active:duration-150">
            <span className="material-symbols-outlined text-white">{activeTab === 'scan' ? 'flash_on' : 'share'}</span>
          </button>
        </div>
      </header>

      <main className="flex-grow flex flex-col justify-center items-center px-6 z-10 relative">
        {activeTab === 'scan' ? (
          <>
            <div className="text-center mb-8">
              <p className="text-white/80 text-sm font-medium drop-shadow-md">Ödeme yapmak veya para göndermek için<br/>QR kodu okutun</p>
            </div>

            {/* Scanner Frame */}
            <button 
              onClick={handleMockScan}
              disabled={scanning}
              className="relative w-64 h-64 mb-12 group active:scale-95 transition-transform"
            >
              {/* Corner markers */}
              <div className="absolute top-0 left-0 w-12 h-12 border-t-4 border-l-4 border-primary rounded-tl-2xl"></div>
              <div className="absolute top-0 right-0 w-12 h-12 border-t-4 border-r-4 border-primary rounded-tr-2xl"></div>
              <div className="absolute bottom-0 left-0 w-12 h-12 border-b-4 border-l-4 border-primary rounded-bl-2xl"></div>
              <div className="absolute bottom-0 right-0 w-12 h-12 border-b-4 border-r-4 border-primary rounded-br-2xl"></div>
              
              {/* Scanning animation line */}
              <div className="absolute top-0 left-0 w-full h-1 bg-primary shadow-[0_0_15px_rgba(253,255,157,1)] animate-[scan_2s_ease-in-out_infinite_alternate]"></div>
              
              <div className="absolute inset-0 flex items-center justify-center bg-primary/5 group-hover:bg-primary/10 transition-colors rounded-2xl">
                <span className="text-primary font-bold text-sm tracking-widest uppercase opacity-0 group-hover:opacity-100 transition-opacity">
                  {scanning ? 'Okunuyor...' : 'Okutmak için tıkla'}
                </span>
              </div>
            </button>

            <div className="flex gap-4 w-full max-w-xs mb-8">
              <button className="flex-1 bg-surface-container-high/80 backdrop-blur-md py-4 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-surface-container-highest transition-colors active:scale-95">
                <span className="material-symbols-outlined text-primary">photo_library</span>
                <span className="text-xs font-bold uppercase tracking-wider">Galeriden Seç</span>
              </button>
            </div>

            <div className="w-full max-w-xs bg-black/40 backdrop-blur-md rounded-2xl p-4 border border-white/10">
              <h3 className="text-white/40 text-[10px] font-bold tracking-widest uppercase mb-3">Son İşlemler</h3>
              <div className="space-y-3">
                {qrHistory.map(item => (
                  <div key={item.id} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                        <span className="material-symbols-outlined text-sm">qr_code_2</span>
                      </div>
                      <div>
                        <p className="font-bold text-xs">{item.name}</p>
                        <p className="text-[8px] text-white/40">{item.date}</p>
                      </div>
                    </div>
                    <p className="font-bold text-xs">{item.amount}</p>
                  </div>
                ))}
              </div>
            </div>
          </>
        ) : (
          <div className="w-full max-w-sm flex flex-col items-center">
            <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl mb-8 relative">
              <div className="w-64 h-64 bg-black/5 rounded-2xl flex items-center justify-center relative overflow-hidden">
                {/* Mock QR Code Pattern */}
                <div className="grid grid-cols-5 gap-2 opacity-80">
                  {Array.from({ length: 25 }).map((_, i) => (
                    <div key={i} className={`w-8 h-8 rounded-sm ${Math.random() > 0.4 ? 'bg-black' : 'bg-transparent'}`}></div>
                  ))}
                </div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-16 h-16 bg-white rounded-2xl shadow-xl flex items-center justify-center border-4 border-white">
                    <span className="text-black font-black text-xl tracking-tighter">p</span>
                  </div>
                </div>
              </div>
            </div>
            
            <div className="text-center mb-10">
              <h2 className="text-2xl font-bold mb-2">{user?.displayName}</h2>
              <p className="text-white/60 text-sm font-medium">Papara No: {userData?.accountNumber}</p>
            </div>

            <div className="grid grid-cols-2 gap-4 w-full">
              <button className="bg-white/10 backdrop-blur-md py-4 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-white/20 transition-colors active:scale-95">
                <span className="material-symbols-outlined text-primary">download</span>
                <span className="text-xs font-bold uppercase tracking-wider">İndir</span>
              </button>
              <button className="bg-white/10 backdrop-blur-md py-4 rounded-2xl flex flex-col items-center justify-center gap-2 hover:bg-white/20 transition-colors active:scale-95">
                <span className="material-symbols-outlined text-primary">share</span>
                <span className="text-xs font-bold uppercase tracking-wider">Paylaş</span>
              </button>
            </div>
          </div>
        )}
      </main>

      <style>{`
        @keyframes scan {
          0% { top: 0; }
          100% { top: 100%; }
        }
      `}</style>
    </div>
  );
}
