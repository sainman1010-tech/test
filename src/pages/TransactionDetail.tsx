import { useNavigate, useLocation } from 'react-router-dom';
import { useRef, useState } from 'react';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import { ReceiptTemplate } from '../components/ReceiptTemplate';
import { useAuth } from '../contexts/AuthContext';

export default function TransactionDetail() {
  const navigate = useNavigate();
  const location = useLocation();
  const { userData } = useAuth();
  const tx = location.state?.transaction;
  const receiptRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);

  if (!tx) {
    return (
      <div className="bg-surface text-on-surface min-h-screen flex flex-col items-center justify-center p-6 text-center">
        <p>İşlem detayı bulunamadı.</p>
        <button onClick={() => navigate(-1)} className="mt-4 text-primary font-bold">Geri Dön</button>
      </div>
    );
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(amount);
  };

  const handleDownloadReceipt = async () => {
    if (!receiptRef.current) return;
    setIsDownloading(true);

    try {
      const canvas = await html2canvas(receiptRef.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });
      
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`Papara_Dekont_${tx.id.slice(0, 8).toUpperCase()}.pdf`);
    } catch (error) {
      console.error('Error generating receipt:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col">
      {/* Hidden Receipt Template for Capture */}
      <div style={{ position: 'absolute', left: '-9999px', top: 0 }}>
        <ReceiptTemplate ref={receiptRef} transaction={tx} userData={userData} />
      </div>

      <header className="w-full top-0 sticky bg-[#0E0E0E] text-[#FDFF9D] z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">İşlem Detayı</h1>
          </div>
          <button className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95 active:duration-150">
            <span className="material-symbols-outlined text-[#FDFF9D]">share</span>
          </button>
        </div>
      </header>

      <main className="px-6 py-8 max-w-md mx-auto w-full">
        <div className="flex flex-col items-center text-center mb-10">
          <div className="w-20 h-20 rounded-full bg-surface-container-high flex items-center justify-center mb-4">
            <span className={`material-symbols-outlined text-4xl ${tx.type === 'receive' || tx.type === 'deposit' ? 'text-primary' : 'text-error'}`}>
              {tx.icon || (tx.type === 'receive' || tx.type === 'deposit' ? 'trending_up' : 'trending_down')}
            </span>
          </div>
          <h2 className="text-2xl font-bold mb-1">{tx.title}</h2>
          <p className="text-on-surface-variant text-sm font-medium uppercase tracking-widest">
            {tx.type === 'send' ? 'Para Gönderimi' : tx.type === 'receive' ? 'Para Alımı' : tx.type === 'deposit' ? 'Para Yatırma' : tx.type === 'withdraw' ? 'Para Çekme' : 'Ödeme'}
          </p>
          <h1 className={`text-4xl font-black mt-4 ${tx.type === 'receive' || tx.type === 'deposit' ? 'text-primary' : ''}`}>
            {tx.type === 'receive' || tx.type === 'deposit' ? '+' : '-'}{formatCurrency(tx.amount)}
          </h1>
        </div>

        <div className="bg-surface-container-low rounded-2xl overflow-hidden border border-outline-variant/10">
          <div className="p-5 border-b border-outline-variant/10 flex justify-between items-center">
            <span className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">Tarih</span>
            <span className="text-sm font-bold">{tx.createdAt?.toDate ? tx.createdAt.toDate().toLocaleString('tr-TR') : 'Az önce'}</span>
          </div>
          <div className="p-5 border-b border-outline-variant/10 flex justify-between items-center">
            <span className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">İşlem No</span>
            <span className="text-sm font-bold font-mono">#{tx.id.slice(0, 8).toUpperCase()}</span>
          </div>
          <div className="p-5 border-b border-outline-variant/10 flex justify-between items-center">
            <span className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">Durum</span>
            <span className="flex items-center gap-1 text-primary text-sm font-bold">
              <span className="material-symbols-outlined text-sm" style={{ fontVariationSettings: "'FILL' 1" }}>check_circle</span>
              Başarılı
            </span>
          </div>
          {tx.description && (
            <div className="p-5 flex flex-col gap-2">
              <span className="text-xs font-bold text-on-surface-variant uppercase tracking-widest">Açıklama</span>
              <p className="text-sm font-medium leading-relaxed">{tx.description}</p>
            </div>
          )}
        </div>

        <div className="mt-8 space-y-3">
          <button 
            onClick={() => navigate('/split-bill', { state: { transaction: tx } })}
            className="w-full bg-primary text-on-primary py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-3 shadow-lg shadow-primary/20 active:scale-95 transition-all"
          >
            <span className="material-symbols-outlined">call_split</span>
            Harcamayı Bölüş
          </button>
          <button 
            onClick={handleDownloadReceipt}
            disabled={isDownloading}
            className="w-full bg-surface-container-high py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-3 hover:bg-surface-container-highest transition-colors active:scale-95 disabled:opacity-50"
          >
            {isDownloading ? (
              <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <span className="material-symbols-outlined text-primary">description</span>
            )}
            {isDownloading ? 'Hazırlanıyor...' : 'Dekont Al'}
          </button>
          <button className="w-full bg-surface-container-high py-4 rounded-xl font-bold text-sm flex items-center justify-center gap-3 hover:bg-surface-container-highest transition-colors active:scale-95">
            <span className="material-symbols-outlined text-primary">replay</span>
            Tekrarla
          </button>
        </div>
      </main>
    </div>
  );
}

