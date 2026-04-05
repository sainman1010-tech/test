import { useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { findNearbyATMs } from '../services/atmService';
import Markdown from 'react-markdown';

export default function FindATM() {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState<'all' | 'papara' | 'partner'>('all');
  const [loading, setLoading] = useState(false);
  const [atmResponse, setAtmResponse] = useState<{ text: string; links: any[] } | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchATMs = async () => {
      setLoading(true);
      setError(null);
      try {
        // Get user location
        navigator.geolocation.getCurrentPosition(
          async (position) => {
            const { latitude, longitude } = position.coords;
            const response = await findNearbyATMs(latitude, longitude);
            setAtmResponse(response);
            setLoading(false);
          },
          async (geoError) => {
            console.warn('Geolocation error, using default location (Istanbul):', geoError);
            // Default to Istanbul coordinates if geolocation fails
            const response = await findNearbyATMs(41.0082, 28.9784);
            setAtmResponse(response);
            setLoading(false);
          }
        );
      } catch (err) {
        console.error('Fetch ATMs failed:', err);
        setError('ATM bilgileri alınamadı. Lütfen tekrar dene.');
        setLoading(false);
      }
    };

    fetchATMs();
  }, []);

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">ATM Bul</h1>
          </div>
        </div>
      </header>

      <main className="flex-grow flex flex-col">
        {/* Map Simulation */}
        <div className="h-64 bg-surface-container-highest relative overflow-hidden">
          <img 
            src="https://images.unsplash.com/photo-1526778548025-fa2f459cd5c1?q=80&w=1000&auto=format&fit=crop" 
            alt="Map View" 
            className="w-full h-full object-cover opacity-60 grayscale"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-surface to-transparent"></div>
          
          {/* Mock ATM Pins */}
          <div className="absolute top-1/4 left-1/3 w-8 h-8 bg-primary rounded-full flex items-center justify-center border-4 border-surface shadow-lg animate-pulse">
            <span className="material-symbols-outlined text-on-primary text-xs">location_on</span>
          </div>
          <div className="absolute top-1/2 right-1/4 w-8 h-8 bg-primary rounded-full flex items-center justify-center border-4 border-surface shadow-lg">
            <span className="material-symbols-outlined text-on-primary text-xs">location_on</span>
          </div>
        </div>

        <div className="px-6 -mt-8 relative z-10">
          <div className="flex bg-surface-container-high p-1 rounded-full mb-8 shadow-xl">
            <button 
              onClick={() => setActiveFilter('all')}
              className={`flex-1 py-2.5 rounded-full text-xs font-bold transition-all ${activeFilter === 'all' ? 'bg-primary text-on-primary' : 'text-on-surface-variant'}`}
            >
              TÜMÜ
            </button>
            <button 
              onClick={() => setActiveFilter('papara')}
              className={`flex-1 py-2.5 rounded-full text-xs font-bold transition-all ${activeFilter === 'papara' ? 'bg-primary text-on-primary' : 'text-on-surface-variant'}`}
            >
              PAPARA
            </button>
            <button 
              onClick={() => setActiveFilter('partner')}
              className={`flex-1 py-2.5 rounded-full text-xs font-bold transition-all ${activeFilter === 'partner' ? 'bg-primary text-on-primary' : 'text-on-surface-variant'}`}
            >
              ORTAK
            </button>
          </div>

          <div className="space-y-4 pb-32">
            <h2 className="text-lg font-bold mb-4">Yakındaki ATM'ler</h2>
            
            {loading ? (
              <div className="flex flex-col items-center justify-center py-12 gap-4">
                <div className="w-10 h-10 border-4 border-primary/20 border-t-primary rounded-full animate-spin"></div>
                <p className="text-sm text-on-surface-variant">En yakın ATM'ler aranıyor...</p>
              </div>
            ) : error ? (
              <div className="text-center py-12">
                <span className="material-symbols-outlined text-4xl text-error mb-4">error</span>
                <p className="text-sm text-on-surface-variant">{error}</p>
              </div>
            ) : (
              <div className="space-y-6">
                <div className="markdown-body text-sm leading-relaxed text-on-surface-variant">
                  <Markdown>{atmResponse?.text || ''}</Markdown>
                </div>
                
                {atmResponse?.links && atmResponse.links.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-bold uppercase tracking-widest text-on-surface-variant">Haritada Gör</h3>
                    {atmResponse.links.map((link, i) => (
                      <a 
                        key={i}
                        href={link.uri}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-surface-container-low p-4 rounded-xl flex items-center justify-between hover:bg-surface-container-high transition-colors border border-outline-variant/10"
                      >
                        <div className="flex items-center gap-3">
                          <span className="material-symbols-outlined text-primary">map</span>
                          <span className="font-bold text-sm">{link.title || 'ATM Konumu'}</span>
                        </div>
                        <span className="material-symbols-outlined text-on-surface-variant">open_in_new</span>
                      </a>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>

      <div className="fixed bottom-8 left-6 right-6">
        <button className="w-full bg-primary text-on-primary py-4 rounded-2xl font-bold text-base shadow-lg shadow-primary/20 flex items-center justify-center gap-3 active:scale-95 transition-transform">
          <span className="material-symbols-outlined">navigation</span>
          En Yakın ATM'ye Yol Tarifi Al
        </button>
      </div>
    </div>
  );
}
