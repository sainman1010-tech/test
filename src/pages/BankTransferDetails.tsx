import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { collection, onSnapshot, query, where } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence } from 'framer-motion';

interface CompanyBankAccount {
  id: string;
  bankName: string;
  accountHolder: string;
  iban: string;
  status: string;
}

export default function BankTransferDetails() {
  const navigate = useNavigate();
  const { userData } = useAuth();
  const [accounts, setAccounts] = useState<CompanyBankAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBank, setSelectedBank] = useState<CompanyBankAccount | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  useEffect(() => {
    const q = query(collection(db, 'system_bank_accounts'), where('status', '==', 'active'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const accountsData = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as CompanyBankAccount[];
      setAccounts(accountsData);
      setLoading(false);
    }, (error) => {
      console.error("Error fetching bank accounts:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const copyToClipboard = (text: string, field: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(field);
    setTimeout(() => setCopiedField(null), 2000);
  };

  if (loading) {
    return (
      <div className="bg-background min-h-screen flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="bg-background text-on-surface min-h-screen pb-10">
      <header className="bg-[#0E0E0E] text-[#FDFF9D] font-['Inter'] text-sm font-medium tracking-tight w-full top-0 sticky z-50">
        <div className="flex justify-between items-center px-6 py-4 w-full">
          <div className="flex items-center gap-3">
            <button onClick={() => selectedBank ? setSelectedBank(null) : navigate(-1)} className="w-10 h-10 flex items-center justify-center rounded-full hover:bg-[#1F1F1F] transition-colors active:scale-95">
              <span className="material-symbols-outlined text-[#FDFF9D]">arrow_back</span>
            </button>
            <h1 className="text-[#FDFF9D] font-bold text-xl tracking-tight">
              {selectedBank ? selectedBank.bankName : 'Havale/Fast Yatırım'}
            </h1>
          </div>
        </div>
      </header>

      <main className="px-6 py-8 max-w-2xl mx-auto">
        <AnimatePresence mode="wait">
          {!selectedBank ? (
            <motion.div 
              key="bank-list"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-4"
            >
              <div className="flex justify-between items-center mb-6">
                <div>
                  <h2 className="text-lg font-bold mb-1">Banka Seçin</h2>
                  <p className="text-sm text-on-surface-variant">Para yatırmak istediğiniz bankayı seçin.</p>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3">
                {accounts.length > 0 ? accounts.map((account) => (
                  <div key={account.id} className="relative group">
                    <button 
                      onClick={() => setSelectedBank(account)}
                      className="w-full flex items-center p-5 rounded-2xl bg-surface-container-low hover:bg-surface-container-high transition-all active:scale-[0.99] group border border-outline-variant/5"
                    >
                      <div className="w-12 h-12 rounded-xl bg-white overflow-hidden p-2 flex items-center justify-center shadow-sm">
                        <span className="material-symbols-outlined text-primary text-2xl">account_balance</span>
                      </div>
                      <div className="ml-4 flex-1 text-left">
                        <h4 className="font-bold text-base">{account.bankName}</h4>
                        <p className="text-xs text-on-surface-variant">7/24 Anında Yatır</p>
                      </div>
                      <span className="material-symbols-outlined text-on-surface-variant group-hover:text-primary transition-colors">chevron_right</span>
                    </button>
                  </div>
                )) : (
                  <div className="p-10 text-center bg-surface-container-low rounded-3xl border border-dashed border-outline-variant">
                    <span className="material-symbols-outlined text-4xl text-on-surface-variant mb-4">search_off</span>
                    <p className="text-on-surface-variant text-sm">Henüz banka hesabı eklenmemiş.</p>
                  </div>
                )}
              </div>

              <div className="mt-8 p-6 bg-primary/5 rounded-3xl border border-primary/10">
                <h4 className="font-bold text-sm mb-2 flex items-center gap-2 text-primary">
                  <span className="material-symbols-outlined text-lg">info</span>
                  Önemli Bilgi
                </h4>
                <p className="text-xs text-on-surface-variant leading-relaxed">
                  Sadece kendi adına kayıtlı banka hesaplarından gönderim yapmalısın. Açıklama kısmına Papara numaranı yazmayı unutma.
                </p>
              </div>
            </motion.div>
          ) : (
            <motion.div 
              key="bank-details"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-6"
            >
              <div className="bg-surface-container-low p-8 rounded-[2rem] border border-outline-variant/10 shadow-sm">
                <div className="flex flex-col items-center mb-8">
                  <div className="w-20 h-20 rounded-2xl bg-white p-4 shadow-md mb-4 flex items-center justify-center">
                    <span className="material-symbols-outlined text-primary text-4xl">account_balance</span>
                  </div>
                  <h2 className="text-xl font-black">{selectedBank.bankName}</h2>
                  <p className="text-xs text-on-surface-variant font-bold uppercase tracking-widest mt-1">HESAP BİLGİLERİ</p>
                </div>

                <div className="space-y-4">
                  <div className="p-4 bg-surface-container-high rounded-2xl relative group">
                    <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">HESAP ADI</p>
                    <p className="font-bold text-sm">{selectedBank.accountHolder}</p>
                    <button 
                      onClick={() => copyToClipboard(selectedBank.accountHolder, 'name')}
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full hover:bg-primary/10 text-primary transition-colors"
                    >
                      <span className="material-symbols-outlined text-xl">
                        {copiedField === 'name' ? 'check' : 'content_copy'}
                      </span>
                    </button>
                  </div>

                  <div className="p-4 bg-surface-container-high rounded-2xl relative group">
                    <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">IBAN</p>
                    <p className="font-mono font-bold text-sm tracking-wider">{selectedBank.iban}</p>
                    <button 
                      onClick={() => copyToClipboard(selectedBank.iban, 'iban')}
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-10 h-10 flex items-center justify-center rounded-full hover:bg-primary/10 text-primary transition-colors"
                    >
                      <span className="material-symbols-outlined text-xl">
                        {copiedField === 'iban' ? 'check' : 'content_copy'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              {/* Required "Hesap no" box */}
              <div className="bg-primary/10 border-2 border-primary/20 p-6 rounded-3xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -mr-12 -mt-12"></div>
                <div className="relative z-10">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-on-primary">
                      <span className="material-symbols-outlined text-sm">priority_high</span>
                    </div>
                    <h4 className="font-black text-primary text-sm uppercase tracking-widest">Açıklama Kısmı</h4>
                  </div>
                  <p className="text-xs text-on-surface font-bold leading-relaxed mb-4">
                    Transferi gerçekleştirirken açıklama kısmına aşağıdaki Papara numaranı yazmayı <span className="text-primary underline">asla unutma</span>. Aksi takdirde işlemin onaylanmayacaktır.
                  </p>
                  <div className="bg-surface p-4 rounded-2xl flex items-center justify-between border border-primary/20">
                    <div>
                      <p className="text-[10px] font-bold text-on-surface-variant uppercase tracking-widest mb-1">PAPARA NO (AÇIKLAMA)</p>
                      <p className="font-black text-lg tracking-widest text-primary">{userData?.accountNumber}</p>
                    </div>
                    <button 
                      onClick={() => copyToClipboard(userData?.accountNumber || '', 'acc')}
                      className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary hover:bg-primary/20 transition-colors"
                    >
                      <span className="material-symbols-outlined">
                        {copiedField === 'acc' ? 'check' : 'content_copy'}
                      </span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-6 bg-surface-container-low rounded-3xl border border-outline-variant/10">
                <h4 className="font-bold text-sm mb-4">Nasıl Para Yatırılır?</h4>
                <ol className="space-y-4">
                  <li className="flex gap-4">
                    <div className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center shrink-0">1</div>
                    <p className="text-xs text-on-surface-variant leading-relaxed">Bankanızın mobil uygulamasına veya internet şubesine giriş yapın.</p>
                  </li>
                  <li className="flex gap-4">
                    <div className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center shrink-0">2</div>
                    <p className="text-xs text-on-surface-variant leading-relaxed">Para Transferi / EFT / Havale bölümüne gidin.</p>
                  </li>
                  <li className="flex gap-4">
                    <div className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center shrink-0">3</div>
                    <p className="text-xs text-on-surface-variant leading-relaxed">Yukarıdaki IBAN ve Hesap Adı bilgilerini alıcı kısmına yapıştırın.</p>
                  </li>
                  <li className="flex gap-4">
                    <div className="w-6 h-6 rounded-full bg-primary/20 text-primary text-xs font-bold flex items-center justify-center shrink-0">4</div>
                    <p className="text-xs text-on-surface-variant font-bold leading-relaxed text-on-surface">Açıklama kısmına Papara numaranızı yazarak işlemi onaylayın.</p>
                  </li>
                </ol>
              </div>

              <button 
                onClick={() => navigate('/')}
                className="w-full bg-primary text-on-primary py-4 rounded-2xl font-bold text-base shadow-lg shadow-primary/20 active:scale-95 transition-transform"
              >
                Tamam
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
