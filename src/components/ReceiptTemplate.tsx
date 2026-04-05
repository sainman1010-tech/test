import React from 'react';

interface ReceiptTemplateProps {
  transaction: any;
  userData: any;
}

export const ReceiptTemplate = React.forwardRef<HTMLDivElement, ReceiptTemplateProps>(({ transaction, userData }, ref) => {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('tr-TR', { style: 'currency', currency: 'TRY' }).format(amount);
  };

  const date = transaction.createdAt?.toDate ? transaction.createdAt.toDate() : new Date();
  const formattedDate = date.toLocaleDateString('tr-TR');
  const formattedTime = date.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });

  const numberToWords = (amount: number) => {
    const units = ['', 'Bir', 'İki', 'Üç', 'Dört', 'Beş', 'Altı', 'Yedi', 'Sekiz', 'Dokuz'];
    const tens = ['', 'On', 'Yirmi', 'Otuz', 'Kırk', 'Elli', 'Altmış', 'Yetmiş', 'Seksen', 'Doksan'];
    const scales = ['', 'Bin', 'Milyon', 'Milyar'];

    let str = '';
    let num = Math.floor(amount);
    let cents = Math.round((amount - num) * 100);

    if (num === 0) return 'Sıfır';

    const convertGroup = (n: number) => {
      let groupStr = '';
      if (n >= 100) {
        groupStr += (Math.floor(n / 100) === 1 ? '' : units[Math.floor(n / 100)]) + 'Yüz';
        n %= 100;
      }
      if (n >= 10) {
        groupStr += tens[Math.floor(n / 10)];
        n %= 10;
      }
      if (n > 0) {
        groupStr += units[n];
      }
      return groupStr;
    };

    let groupIdx = 0;
    while (num > 0) {
      let group = num % 1000;
      if (group > 0) {
        let groupStr = convertGroup(group);
        if (groupIdx === 1 && group === 1) groupStr = ''; // "Bir Bin" yerine "Bin"
        str = groupStr + scales[groupIdx] + str;
      }
      num = Math.floor(num / 1000);
      groupIdx++;
    }

    let result = 'YALNIZ ' + str + ' TL';
    if (cents > 0) {
      result += ' ' + convertGroup(cents) + ' KR';
    }
    return result + '.';
  };

  return (
    <div 
      ref={ref}
      className="p-10 w-[595px] min-h-[842px] font-sans relative"
      style={{ 
        boxSizing: 'border-box', 
        backgroundColor: '#ffffff', 
        color: '#000000',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Header Section */}
      <div className="flex justify-between items-center mb-8">
        <div className="flex items-center gap-3">
          <div 
            className="w-12 h-12 rounded-2xl flex items-center justify-center" 
            style={{ backgroundColor: '#000000', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}
          >
            <span className="font-black text-2xl" style={{ color: '#ffffff' }}>P</span>
          </div>
          <div className="flex flex-col">
            <span className="text-2xl font-black tracking-tighter leading-none">papara</span>
            <span className="text-[8px] font-bold tracking-[0.2em] mt-1" style={{ color: '#9ca3af' }}>ELEKTRONİK PARA A.Ş.</span>
          </div>
        </div>
        
        <div 
          className="flex-1 ml-12 h-14 rounded-l-full flex items-center justify-between px-8"
          style={{ 
            background: 'linear-gradient(90deg, #000000 0%, #2d2d2d 100%)',
            color: '#ffffff',
            boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)'
          }}
        >
          <span className="text-xl font-black tracking-tight uppercase">Dekont</span>
          <div className="text-[8px] leading-tight text-right opacity-60 font-medium">
            Genel Müdürlük: Büyükdere Cad. No:143<br />
            Esentepe, Şişli, İstanbul / Türkiye<br />
            www.papara.com
          </div>
        </div>
      </div>

      <div className="text-center mb-6">
        <h3 
          className="text-[11px] font-black uppercase tracking-[0.3em] pb-2 inline-block px-12"
          style={{ color: '#9ca3af', borderBottom: '1px solid #f3f4f6' }}
        >
          {transaction.type === 'send' || transaction.type === 'withdraw' ? 'PARA TRANSFERİ / HAVALE' : 'GELEN TRANSFER / YATIRMA'}
        </h3>
      </div>

      {/* Top Boxes */}
      <div className="grid grid-cols-2 gap-6 mb-6">
        <div 
          className="border rounded-3xl p-5" 
          style={{ borderColor: '#f3f4f6', backgroundColor: '#fafafa', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}
        >
          <table className="w-full text-[10px] border-separate border-spacing-y-1.5">
            <tbody>
              <tr>
                <td className="font-bold w-28 uppercase tracking-tighter" style={{ color: '#9ca3af' }}>MÜŞTERİ NO</td>
                <td className="font-black">: {userData?.accountNumber || '8508207'}</td>
              </tr>
              <tr>
                <td className="font-bold uppercase tracking-tighter" style={{ color: '#9ca3af' }}>İŞLEM TARİHİ</td>
                <td className="font-black">: {formattedDate}</td>
              </tr>
              <tr>
                <td className="font-bold uppercase tracking-tighter" style={{ color: '#9ca3af' }}>İŞLEM SAATİ</td>
                <td className="font-black">: {formattedTime}</td>
              </tr>
              <tr>
                <td className="font-bold uppercase tracking-tighter" style={{ color: '#9ca3af' }}>İŞLEM YERİ</td>
                <td className="font-black">: PAPARA MOBİL</td>
              </tr>
              <tr>
                <td className="font-bold uppercase tracking-tighter" style={{ color: '#9ca3af' }}>DÜZENLEME TARİHİ</td>
                <td className="font-black">: {formattedDate}</td>
              </tr>
            </tbody>
          </table>
        </div>

        <div 
          className="border rounded-3xl p-5 flex flex-col justify-center" 
          style={{ borderColor: '#f3f4f6', backgroundColor: '#fafafa', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}
        >
          <p className="text-[10px] font-bold uppercase mb-2 tracking-tighter" style={{ color: '#9ca3af' }}>SAYIN</p>
          <p className="text-sm font-black uppercase leading-tight">{userData?.displayName || 'Papara Kullanıcısı'}</p>
          <div className="mt-3 pt-3" style={{ borderTop: '1px solid #e5e7eb' }}>
            <p className="text-[9px] font-bold leading-relaxed" style={{ color: '#6b7280' }}>
              TÜRKİYE CUMHURİYETİ<br />
              ELEKTRONİK PARA KURULUŞU<br />
              KULLANICI HESABI
            </p>
          </div>
        </div>
      </div>

      {/* Main Details Box */}
      <div 
        className="border rounded-3xl p-8 mb-6 flex-1 relative overflow-hidden" 
        style={{ borderColor: '#f3f4f6', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}
      >
        {/* Subtle Watermark */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 opacity-[0.02] pointer-events-none rotate-[-30deg]">
          <span className="text-[120px] font-black">PAPARA</span>
        </div>

        <div className="mb-8 relative z-10">
          <p 
            className="text-[11px] font-black mb-4 uppercase tracking-widest border-l-4 border-black pl-3"
            style={{ color: '#111827' }}
          >
            {transaction.description || 'PARA TRANSFERİ İŞLEMİ'}
          </p>
        </div>

        <table className="w-full text-[11px] border-separate border-spacing-y-3 relative z-10">
          <tbody>
            <tr>
              <td className="font-bold w-36 uppercase tracking-tighter" style={{ color: '#9ca3af' }}>ALICI / ÜYE ADI</td>
              <td className="font-black">: {transaction.type === 'send' ? transaction.title : (transaction.type === 'withdraw' ? 'Banka Hesabı' : 'Papara Hesabı')}</td>
            </tr>
            {transaction.iban && (
              <tr>
                <td className="font-bold uppercase tracking-tighter" style={{ color: '#9ca3af' }}>ALICI IBAN</td>
                <td className="font-black font-mono">: {transaction.iban.replace(/(.{4})/g, '$1 ')}</td>
              </tr>
            )}
            <tr>
              <td className="font-bold uppercase tracking-tighter" style={{ color: '#9ca3af' }}>GÖNDEREN ADI</td>
              <td className="font-black">: {transaction.type === 'receive' ? transaction.title : (userData?.displayName || 'Papara Kullanıcısı')}</td>
            </tr>
            <tr>
              <td className="font-bold uppercase tracking-tighter" style={{ color: '#9ca3af' }}>MASRAF TUTARI</td>
              <td className="font-black">: 0,00 TL</td>
            </tr>
            <tr>
              <td className="font-bold uppercase tracking-tighter" style={{ color: '#9ca3af' }}>BSMV / VERGİ</td>
              <td className="font-black">: 0,00 TL</td>
            </tr>
            <tr>
              <td className="font-bold uppercase tracking-tighter" style={{ color: '#9ca3af' }}>TOPLAM MASRAF</td>
              <td className="font-black">: 0,00 TL</td>
            </tr>
          </tbody>
        </table>

        <div className="mt-16 pt-8 border-t border-dashed relative z-10" style={{ borderColor: '#e5e7eb' }}>
          <p className="text-xs font-black italic tracking-tight" style={{ color: '#000000' }}>
            {numberToWords(transaction.amount)}
          </p>
        </div>
      </div>

      {/* Bottom Boxes */}
      <div className="grid grid-cols-2 gap-6 mb-10">
        <div 
          className="border rounded-2xl p-4 flex justify-between items-center" 
          style={{ borderColor: '#f3f4f6', boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)' }}
        >
          <span className="text-[10px] font-bold uppercase tracking-tighter" style={{ color: '#9ca3af' }}>SIRA NO :</span>
          <span className="text-[11px] font-black font-mono tracking-tighter">{transaction.id.toUpperCase()}</span>
        </div>
        <div 
          className="border rounded-2xl p-4 flex justify-between items-center" 
          style={{ borderColor: '#000000', backgroundColor: '#000000', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' }}
        >
          <span className="text-[10px] font-bold uppercase tracking-tighter" style={{ color: '#9ca3af' }}>TOPLAM TUTAR :</span>
          <span className="text-lg font-black" style={{ color: '#ffffff' }}>
            {transaction.type === 'receive' || transaction.type === 'deposit' ? '+' : '-'}{formatCurrency(transaction.amount)}
          </span>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-auto pt-6 border-t flex justify-between items-end" style={{ borderColor: '#f3f4f6' }}>
        <div className="max-w-[420px]">
          <p className="text-[8px] font-medium leading-normal" style={{ color: '#9ca3af' }}>
            Bu dekont elektronik ortamda Papara sistemi tarafından otomatik olarak oluşturulmuştur. 6493 sayılı Kanun uyarınca TCMB tarafından denetlenen Papara Elektronik Para A.Ş. güvencesindedir. İşlem detayları ile ilgili uyuşmazlıklarda Papara kayıtları esastır.
          </p>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-[11px] font-black tracking-widest" style={{ color: '#e5e7eb' }}>1 / 1</span>
          <span className="text-[8px] font-bold mt-1 uppercase tracking-tighter" style={{ color: '#d1d5db' }}>ORİJİNAL BELGE</span>
        </div>
      </div>

    </div>
  );
});
