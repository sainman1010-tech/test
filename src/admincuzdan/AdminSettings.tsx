import React, { useState, useEffect } from 'react';
import { 
  Settings, 
  ShieldCheck, 
  Lock, 
  Globe, 
  Bell, 
  Database, 
  Activity, 
  Save, 
  AlertTriangle, 
  CheckCircle2, 
  RefreshCw,
  Smartphone,
  CreditCard,
  Wallet
} from 'lucide-react';
import { doc, onSnapshot, updateDoc, setDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { motion } from 'framer-motion';
import { logAdminAction } from '../utils/adminLogger';

export default function AdminSettings() {
  const [settings, setSettings] = useState<any>({
    maintenanceMode: false,
    minDeposit: 10,
    maxDeposit: 10000,
    minWithdraw: 20,
    maxWithdraw: 5000,
    systemEmail: 'admin@papara-clone.com',
    allowNewRegistrations: true,
    googlePayEnabled: true,
    cardPaymentEnabled: false
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    const unsubscribe = onSnapshot(doc(db, 'system', 'settings'), (doc) => {
      if (doc.exists()) {
        setSettings(doc.data());
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await setDoc(doc(db, 'system', 'settings'), settings);
      
      await logAdminAction(
        'update_settings',
        `Sistem ayarları güncellendi. Bakım Modu: ${settings.maintenanceMode}, Kayıtlar: ${settings.allowNewRegistrations}`,
        'settings'
      );

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (error) {
      console.error("Error saving settings", error);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="w-8 h-8 border-4 border-[#FDFF9D] border-t-transparent rounded-full animate-spin"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">Sistem Ayarları</h1>
          <p className="text-gray-500">Uygulamanın genel çalışma parametrelerini buradan yönetin.</p>
        </div>
        <button 
          onClick={handleSave}
          disabled={saving}
          className="px-8 py-4 bg-[#FDFF9D] text-black rounded-2xl font-bold flex items-center gap-3 hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-50"
        >
          {saving ? <RefreshCw size={20} className="animate-spin" /> : <Save size={20} />}
          {success ? 'Kaydedildi!' : 'Değişiklikleri Kaydet'}
        </button>
      </div>

      <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* General Settings */}
        <div className="bg-[#111111] p-8 rounded-[40px] border border-white/5 space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
            <Globe size={20} className="text-[#FDFF9D]" />
            Genel Ayarlar
          </h2>

          <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
            <div className="flex flex-col">
              <span className="font-bold text-sm">Bakım Modu</span>
              <span className="text-xs text-gray-500">Uygulamayı tüm kullanıcılara kapatır.</span>
            </div>
            <button 
              type="button"
              onClick={() => setSettings({ ...settings, maintenanceMode: !settings.maintenanceMode })}
              className={`w-12 h-6 rounded-full transition-colors relative ${settings.maintenanceMode ? 'bg-red-500' : 'bg-gray-700'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.maintenanceMode ? 'left-7' : 'left-1'}`}></div>
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
            <div className="flex flex-col">
              <span className="font-bold text-sm">Yeni Kayıtlar</span>
              <span className="text-xs text-gray-500">Yeni kullanıcı kaydına izin verir.</span>
            </div>
            <button 
              type="button"
              onClick={() => setSettings({ ...settings, allowNewRegistrations: !settings.allowNewRegistrations })}
              className={`w-12 h-6 rounded-full transition-colors relative ${settings.allowNewRegistrations ? 'bg-green-500' : 'bg-gray-700'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.allowNewRegistrations ? 'left-7' : 'left-1'}`}></div>
            </button>
          </div>

          <div className="space-y-2">
            <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Sistem E-posta</label>
            <div className="relative">
              <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500" size={18} />
              <input 
                type="email" 
                value={settings.systemEmail}
                onChange={(e) => setSettings({ ...settings, systemEmail: e.target.value })}
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 pl-12 pr-4 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
              />
            </div>
          </div>
        </div>

        {/* Payment Settings */}
        <div className="bg-[#111111] p-8 rounded-[40px] border border-white/5 space-y-6">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
            <CreditCard size={20} className="text-[#FDFF9D]" />
            Ödeme Yöntemleri
          </h2>

          <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/10 text-blue-400 rounded-xl">
                <Smartphone size={18} />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-sm">Google Pay</span>
                <span className="text-xs text-gray-500">Hızlı ödeme sistemi.</span>
              </div>
            </div>
            <button 
              type="button"
              onClick={() => setSettings({ ...settings, googlePayEnabled: !settings.googlePayEnabled })}
              className={`w-12 h-6 rounded-full transition-colors relative ${settings.googlePayEnabled ? 'bg-green-500' : 'bg-gray-700'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.googlePayEnabled ? 'left-7' : 'left-1'}`}></div>
            </button>
          </div>

          <div className="flex items-center justify-between p-4 bg-white/5 rounded-2xl border border-white/5">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-purple-500/10 text-purple-400 rounded-xl">
                <CreditCard size={18} />
              </div>
              <div className="flex flex-col">
                <span className="font-bold text-sm">Banka/Kredi Kartı</span>
                <span className="text-xs text-gray-500">Doğrudan kartla ödeme.</span>
              </div>
            </div>
            <button 
              type="button"
              onClick={() => setSettings({ ...settings, cardPaymentEnabled: !settings.cardPaymentEnabled })}
              className={`w-12 h-6 rounded-full transition-colors relative ${settings.cardPaymentEnabled ? 'bg-green-500' : 'bg-gray-700'}`}
            >
              <div className={`absolute top-1 w-4 h-4 bg-white rounded-full transition-all ${settings.cardPaymentEnabled ? 'left-7' : 'left-1'}`}></div>
            </button>
          </div>
        </div>

        {/* Limits Settings */}
        <div className="bg-[#111111] p-8 rounded-[40px] border border-white/5 space-y-6 md:col-span-2">
          <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
            <Activity size={20} className="text-[#FDFF9D]" />
            İşlem Limitleri
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Min Yatırma (₺)</label>
              <input 
                type="number" 
                value={settings.minDeposit}
                onChange={(e) => setSettings({ ...settings, minDeposit: Number(e.target.value) })}
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Max Yatırma (₺)</label>
              <input 
                type="number" 
                value={settings.maxDeposit}
                onChange={(e) => setSettings({ ...settings, maxDeposit: Number(e.target.value) })}
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Min Çekme (₺)</label>
              <input 
                type="number" 
                value={settings.minWithdraw}
                onChange={(e) => setSettings({ ...settings, minWithdraw: Number(e.target.value) })}
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-500 ml-2 uppercase tracking-widest">Max Çekme (₺)</label>
              <input 
                type="number" 
                value={settings.maxWithdraw}
                onChange={(e) => setSettings({ ...settings, maxWithdraw: Number(e.target.value) })}
                className="w-full bg-white/5 border border-white/5 rounded-2xl py-4 px-6 outline-none focus:border-[#FDFF9D] transition-colors font-bold"
              />
            </div>
          </div>
        </div>

        {/* Security Warning */}
        <div className="md:col-span-2 bg-red-500/10 border border-red-500/20 p-6 rounded-3xl flex items-start gap-4">
          <div className="p-3 bg-red-500/20 rounded-2xl text-red-500">
            <AlertTriangle size={24} />
          </div>
          <div>
            <h3 className="font-bold text-red-500 mb-1">Dikkat: Kritik Değişiklikler</h3>
            <p className="text-sm text-red-500/70 leading-relaxed">
              Bu sayfadaki ayarlar tüm kullanıcıları ve finansal işlemleri doğrudan etkiler. Bakım modunu açtığınızda yöneticiler hariç kimse sisteme erişemez. Lütfen değişiklikleri kaydetmeden önce kontrol edin.
            </p>
          </div>
        </div>
      </form>
    </div>
  );
}
