import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function VoiceAssistant() {
  const navigate = useNavigate();
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [response, setResponse] = useState('');

  const commandHistory = [
    { id: '1', command: 'Para gönder', date: 'Bugün, 10:30' },
    { id: '2', command: 'Bakiyemi söyle', date: 'Dün, 15:45' },
  ];

  const handleMicClick = () => {
    setIsListening(!isListening);
    if (!isListening) {
      setTranscript('Dinliyorum...');
      setTimeout(() => {
        setTranscript('Ahmet\'e 100 TL gönder');
        setTimeout(() => {
          setResponse('Ahmet Yılmaz\'a 100,00 ₺ gönderiyorum. Onaylıyor musun?');
        }, 1000);
      }, 2000);
    } else {
      setTranscript('');
      setResponse('');
    }
  };

  return (
    <div className="bg-[#0E0E0E] text-white min-h-screen flex flex-col relative overflow-hidden">
      {/* Background Glow */}
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,rgba(253,255,157,0.05),transparent_70%)]"></div>
      
      <header className="w-full top-0 sticky bg-transparent z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-white/5 transition-colors active:scale-95 active:duration-150">
            <span className="material-symbols-outlined text-[#FDFF9D]">close</span>
          </button>
          <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight italic">Sesli Asistan</h1>
          <div className="w-10"></div>
        </div>
      </header>

      <main className="flex-grow flex flex-col items-center justify-center px-8 relative z-10">
        <AnimatePresence mode="wait">
          {transcript && (
            <motion.div 
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="text-center mb-12"
            >
              <p className="text-2xl font-bold text-white/90 leading-tight mb-4 italic">"{transcript}"</p>
              {response && (
                <motion.p 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-primary font-medium text-lg"
                >
                  {response}
                </motion.p>
              )}
            </motion.div>
          )}
        </AnimatePresence>

        {!transcript && (
          <div className="text-center mb-12">
            <h2 className="text-3xl font-black italic mb-4">Sana nasıl yardımcı olabilirim?</h2>
            <p className="text-sm text-white/50 max-w-[280px] mx-auto leading-relaxed">
              "Para gönder", "Bakiyemi söyle" veya "Kartımı dondur" gibi komutlar verebilirsin.
            </p>
          </div>
        )}

        {!transcript && (
          <div className="w-full max-w-xs mb-12">
            <h3 className="text-white/30 text-[10px] font-bold tracking-widest uppercase mb-4 px-2">Son Komutlar</h3>
            <div className="bg-white/5 rounded-2xl overflow-hidden border border-white/5">
              {commandHistory.map((item, i) => (
                <div key={item.id} className={`p-4 flex justify-between items-center ${i !== commandHistory.length - 1 ? 'border-b border-white/5' : ''}`}>
                  <div className="flex items-center gap-3">
                    <span className="material-symbols-outlined text-white/30 text-sm">history</span>
                    <p className="text-sm font-medium">{item.command}</p>
                  </div>
                  <p className="text-[10px] text-white/30">{item.date}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="relative">
          {isListening && (
            <div className="absolute inset-0 -m-8">
              <motion.div 
                animate={{ scale: [1, 1.5, 1], opacity: [0.3, 0.1, 0.3] }}
                transition={{ duration: 2, repeat: Infinity }}
                className="w-full h-full bg-primary/20 rounded-full blur-2xl"
              ></motion.div>
            </div>
          )}
          
          <button 
            onClick={handleMicClick}
            className={`w-24 h-24 rounded-full flex items-center justify-center transition-all duration-500 relative z-10 ${isListening ? 'bg-primary text-on-primary scale-110 shadow-[0_0_50px_rgba(253,255,157,0.4)]' : 'bg-white/5 text-primary border border-primary/20 hover:bg-white/10'}`}
          >
            <span className="material-symbols-outlined text-4xl" style={{ fontVariationSettings: isListening ? "'FILL' 1" : "'FILL' 0" }}>
              {isListening ? 'graphic_eq' : 'mic'}
            </span>
          </button>
        </div>
      </main>

      <footer className="p-8 text-center relative z-10">
        <div className="flex justify-center gap-2 mb-4">
          <div className="w-1 h-1 rounded-full bg-primary"></div>
          <div className="w-1 h-1 rounded-full bg-primary/40"></div>
          <div className="w-1 h-1 rounded-full bg-primary/40"></div>
        </div>
        <p className="text-[10px] uppercase font-bold tracking-[0.3em] text-white/30">Papara Voice AI v2.0</p>
      </footer>
    </div>
  );
}
