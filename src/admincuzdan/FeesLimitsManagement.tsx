import React, { useState, useEffect } from 'react';
import { 
  Sliders, 
  Save, 
  ShieldAlert, 
  ShieldCheck,
  Percent,
  ArrowLeftRight,
  ArrowDownLeft,
  ArrowUpRight,
  Activity
} from 'lucide-react';
import { doc, onSnapshot, setDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { motion } from 'framer-motion';

export default function FeesLimitsManagement() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [settings, setSettings] = useState({
    unverified: {
      maxBalance: 2750,
      monthlyDepositLimit: 2750,
      monthlyWithdrawLimit: 0,
      dailySendLimit: 0,
      monthlySendLimit: 0,
      dailyDepositLimit: 1000,
      dailyWithdrawLimit: 0,
      canSendMoney: false,
      canReceiveMoney: true,
      canWithdrawMoney: false
    },
    verified: {
      maxBalance: 500000,
      monthlyDepositLimit: 500000,
      monthlyWithdrawLimit: 500000,
      dailySendLimit: 50000,
      monthlySendLimit: 250000,
      dailyDepositLimit: 50000,
      dailyWithdrawLimit: 10000,
      canSendMoney: true,
      canReceiveMoney: true,
      canWithdrawMoney: true
    },
    fees: {
      depositFeePercent: 0,
      withdrawFeePercent: 1.5,
      transferFeePercent: 0,
      minWithdrawFee: 2
    }
  });

  useEffect(() => {
    const docRef = doc(db, 'system_settings', 'fees_limits');
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        setSettings(docSnap.data() as any);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSave = async () => {
    setSaving(true);
    try {
      await setDoc(doc(db, 'system_settings', 'fees_limits'), {
        ...settings,
        updatedAt: serverTimestamp()
      });
      alert('Ayarlar başarıyla kaydedildi.');
    } catch (error) {
      console.error("Error saving settings", error);
      alert('Ayarlar kaydedilirken bir hata oluştu.');
    } finally {
      setSaving(false);
    }
  };

  const handleChange = (section: 'unverified' | 'verified' | 'fees', field: string, value: any) => {
    setSettings(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [field]: value
      }
    }));
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-4 border-[#FDFF9D] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-5xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Limit ve Komisyonlar</h1>
          <p className="text-gray-500">Kullanıcı hesap limitlerini ve işlem komisyon oranlarını yönetin.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={saving}
          className="px-6 py-3 bg-[#FDFF9D] text-black rounded-2xl font-bold flex items-center gap-2 hover:scale-[1.02] active:scale-95 transition-transform disabled:opacity-50"
        >
          {saving ? (
            <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin"></div>
          ) : (
            <><Save size={18} /> Kaydet</>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Unverified Account Limits */}
        <div className="bg-[#111111] p-8 rounded-[40px] border border-white/5 space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-red-500/10 text-red-400 rounded-2xl">
              <ShieldAlert size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold">Onaysız Hesap Limitleri</h2>
              <p className="text-xs text-gray-500">Kimlik onayı yapmamış kullanıcılar</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Maksimum Bakiye (₺)</label>
              <input 
                type="number" 
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                value={settings.unverified.maxBalance}
                onChange={(e) => handleChange('unverified', 'maxBalance', Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Günlük Yatırma Limiti (₺)</label>
              <input 
                type="number" 
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                value={settings.unverified.dailyDepositLimit}
                onChange={(e) => handleChange('unverified', 'dailyDepositLimit', Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Aylık Yatırma Limiti (₺)</label>
              <input 
                type="number" 
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                value={settings.unverified.monthlyDepositLimit}
                onChange={(e) => handleChange('unverified', 'monthlyDepositLimit', Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Günlük Çekme Limiti (₺)</label>
              <input 
                type="number" 
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                value={settings.unverified.dailyWithdrawLimit}
                onChange={(e) => handleChange('unverified', 'dailyWithdrawLimit', Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Aylık Çekme Limiti (₺)</label>
              <input 
                type="number" 
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                value={settings.unverified.monthlyWithdrawLimit}
                onChange={(e) => handleChange('unverified', 'monthlyWithdrawLimit', Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Günlük Gönderim Limiti (₺)</label>
              <input 
                type="number" 
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                value={settings.unverified.dailySendLimit}
                onChange={(e) => handleChange('unverified', 'dailySendLimit', Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Aylık Gönderim Limiti (₺)</label>
              <input 
                type="number" 
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                value={settings.unverified.monthlySendLimit}
                onChange={(e) => handleChange('unverified', 'monthlySendLimit', Number(e.target.value))}
              />
            </div>
            
            <div className="pt-4 space-y-3 border-t border-white/5">
              <label className="flex items-center justify-between p-4 bg-white/5 rounded-2xl cursor-pointer hover:bg-white/10 transition-colors">
                <span className="font-bold text-sm">Para Gönderebilir</span>
                <input 
                  type="checkbox" 
                  className="w-5 h-5 accent-[#FDFF9D]"
                  checked={settings.unverified.canSendMoney}
                  onChange={(e) => handleChange('unverified', 'canSendMoney', e.target.checked)}
                />
              </label>
              <label className="flex items-center justify-between p-4 bg-white/5 rounded-2xl cursor-pointer hover:bg-white/10 transition-colors">
                <span className="font-bold text-sm">Para Alabilir</span>
                <input 
                  type="checkbox" 
                  className="w-5 h-5 accent-[#FDFF9D]"
                  checked={settings.unverified.canReceiveMoney}
                  onChange={(e) => handleChange('unverified', 'canReceiveMoney', e.target.checked)}
                />
              </label>
              <label className="flex items-center justify-between p-4 bg-white/5 rounded-2xl cursor-pointer hover:bg-white/10 transition-colors">
                <span className="font-bold text-sm">Para Çekebilir</span>
                <input 
                  type="checkbox" 
                  className="w-5 h-5 accent-[#FDFF9D]"
                  checked={settings.unverified.canWithdrawMoney}
                  onChange={(e) => handleChange('unverified', 'canWithdrawMoney', e.target.checked)}
                />
              </label>
            </div>
          </div>
        </div>

        {/* Verified Account Limits */}
        <div className="bg-[#111111] p-8 rounded-[40px] border border-white/5 space-y-6">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-green-500/10 text-green-400 rounded-2xl">
              <ShieldCheck size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold">Onaylı Hesap Limitleri</h2>
              <p className="text-xs text-gray-500">Kimlik onayı tamamlanmış kullanıcılar</p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Maksimum Bakiye (₺)</label>
              <input 
                type="number" 
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                value={settings.verified.maxBalance}
                onChange={(e) => handleChange('verified', 'maxBalance', Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Günlük Yatırma Limiti (₺)</label>
              <input 
                type="number" 
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                value={settings.verified.dailyDepositLimit}
                onChange={(e) => handleChange('verified', 'dailyDepositLimit', Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Aylık Yatırma Limiti (₺)</label>
              <input 
                type="number" 
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                value={settings.verified.monthlyDepositLimit}
                onChange={(e) => handleChange('verified', 'monthlyDepositLimit', Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Günlük Çekme Limiti (₺)</label>
              <input 
                type="number" 
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                value={settings.verified.dailyWithdrawLimit}
                onChange={(e) => handleChange('verified', 'dailyWithdrawLimit', Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Aylık Çekme Limiti (₺)</label>
              <input 
                type="number" 
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                value={settings.verified.monthlyWithdrawLimit}
                onChange={(e) => handleChange('verified', 'monthlyWithdrawLimit', Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Günlük Gönderim Limiti (₺)</label>
              <input 
                type="number" 
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                value={settings.verified.dailySendLimit}
                onChange={(e) => handleChange('verified', 'dailySendLimit', Number(e.target.value))}
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Aylık Gönderim Limiti (₺)</label>
              <input 
                type="number" 
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                value={settings.verified.monthlySendLimit}
                onChange={(e) => handleChange('verified', 'monthlySendLimit', Number(e.target.value))}
              />
            </div>
            
            <div className="pt-4 space-y-3 border-t border-white/5">
              <label className="flex items-center justify-between p-4 bg-white/5 rounded-2xl cursor-pointer hover:bg-white/10 transition-colors">
                <span className="font-bold text-sm">Para Gönderebilir</span>
                <input 
                  type="checkbox" 
                  className="w-5 h-5 accent-[#FDFF9D]"
                  checked={settings.verified.canSendMoney}
                  onChange={(e) => handleChange('verified', 'canSendMoney', e.target.checked)}
                />
              </label>
              <label className="flex items-center justify-between p-4 bg-white/5 rounded-2xl cursor-pointer hover:bg-white/10 transition-colors">
                <span className="font-bold text-sm">Para Alabilir</span>
                <input 
                  type="checkbox" 
                  className="w-5 h-5 accent-[#FDFF9D]"
                  checked={settings.verified.canReceiveMoney}
                  onChange={(e) => handleChange('verified', 'canReceiveMoney', e.target.checked)}
                />
              </label>
              <label className="flex items-center justify-between p-4 bg-white/5 rounded-2xl cursor-pointer hover:bg-white/10 transition-colors">
                <span className="font-bold text-sm">Para Çekebilir</span>
                <input 
                  type="checkbox" 
                  className="w-5 h-5 accent-[#FDFF9D]"
                  checked={settings.verified.canWithdrawMoney}
                  onChange={(e) => handleChange('verified', 'canWithdrawMoney', e.target.checked)}
                />
              </label>
            </div>
          </div>
        </div>

        {/* Fees */}
        <div className="bg-[#111111] p-8 rounded-[40px] border border-white/5 space-y-6 lg:col-span-2">
          <div className="flex items-center gap-3 mb-2">
            <div className="p-3 bg-blue-500/10 text-blue-400 rounded-2xl">
              <Sliders size={24} />
            </div>
            <div>
              <h2 className="text-xl font-bold">Komisyon Oranları</h2>
              <p className="text-xs text-gray-500">İşlemlerden alınacak kesinti oranları</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest flex items-center gap-2">
                <ArrowDownLeft size={14} /> Yatırma Komisyonu (%)
              </label>
              <div className="relative">
                <Percent className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input 
                  type="number" 
                  step="0.1"
                  className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                  value={settings.fees.depositFeePercent}
                  onChange={(e) => handleChange('fees', 'depositFeePercent', Number(e.target.value))}
                />
              </div>
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest flex items-center gap-2">
                <ArrowUpRight size={14} /> Çekme Komisyonu (%)
              </label>
              <div className="relative">
                <Percent className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input 
                  type="number" 
                  step="0.1"
                  className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                  value={settings.fees.withdrawFeePercent}
                  onChange={(e) => handleChange('fees', 'withdrawFeePercent', Number(e.target.value))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest flex items-center gap-2">
                <ArrowLeftRight size={14} /> Transfer Komisyonu (%)
              </label>
              <div className="relative">
                <Percent className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
                <input 
                  type="number" 
                  step="0.1"
                  className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                  value={settings.fees.transferFeePercent}
                  onChange={(e) => handleChange('fees', 'transferFeePercent', Number(e.target.value))}
                />
              </div>
            </div>
          </div>
          
          <div className="pt-4 border-t border-white/5">
            <div className="max-w-xs space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Minimum Çekme Komisyonu (₺)</label>
              <input 
                type="number" 
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
                value={settings.fees.minWithdrawFee}
                onChange={(e) => handleChange('fees', 'minWithdrawFee', Number(e.target.value))}
              />
              <p className="text-[10px] text-gray-500 ml-2">Yüzdelik komisyon bu tutarın altında kalırsa, bu tutar tahsil edilir.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
