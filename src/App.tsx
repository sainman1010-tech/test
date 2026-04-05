import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { doc, onSnapshot } from 'firebase/firestore';
import { db } from './firebase';
import Layout from './components/Layout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import Transactions from './pages/Transactions';
import Cards from './pages/Cards';
import Payments from './pages/Payments';
import Profile from './pages/Profile';
import SendMoney from './pages/SendMoney';
import WithdrawMoney from './pages/WithdrawMoney';
import DepositMoney from './pages/DepositMoney';
import AmountEntry from './pages/AmountEntry';
import TransactionConfirm from './pages/TransactionConfirm';
import QRScanner from './pages/QRScanner';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';
import BillPayment from './pages/BillPayment';
import Cashback from './pages/Cashback';
import Istanbulkart from './pages/Istanbulkart';
import RequestMoney from './pages/RequestMoney';
import FindATM from './pages/FindATM';
import TransactionDetail from './pages/TransactionDetail';
import HelpCenter from './pages/HelpCenter';
import VerifyAccount from './pages/VerifyAccount';
import CardDetail from './pages/CardDetail';
import SplitBill from './pages/SplitBill';
import SupportChat from './pages/SupportChat';
import PrivacySettings from './pages/PrivacySettings';
import LimitsAndPermissions from './pages/LimitsAndPermissions';
import GamePins from './pages/GamePins';
import Investment from './pages/Investment';
import Donations from './pages/Donations';
import GlobalSearch from './pages/GlobalSearch';
import SecurityCenter from './pages/SecurityCenter';
import ApplyCard from './pages/ApplyCard';
import Assistant from './pages/Assistant';
import Insurance from './pages/Insurance';
import Subscriptions from './pages/Subscriptions';
import GiftCards from './pages/GiftCards';
import SharedAccount from './pages/SharedAccount';
import VoiceAssistant from './pages/VoiceAssistant';
import BankTransferDetails from './pages/BankTransferDetails';
import CardDeposit from './pages/CardDeposit';
import AtmDeposit from './pages/AtmDeposit';
import IbanWithdrawal from './pages/IbanWithdrawal';
import ProtectedRoute from './components/ProtectedRoute';
import AdminProtectedRoute from './admincuzdan/AdminProtectedRoute';
import AdminLogin from './admincuzdan/AdminLogin';
import AdminLayout from './admincuzdan/AdminLayout';
import AdminDashboard from './admincuzdan/AdminDashboard';
import UserManagement from './admincuzdan/UserManagement';
import TransactionManagement from './admincuzdan/TransactionManagement';
import NotificationManagement from './admincuzdan/NotificationManagement';
import AdminSettings from './admincuzdan/AdminSettings';
import VerificationManagement from './admincuzdan/VerificationManagement';
import SupportManagement from './admincuzdan/SupportManagement';
import CardManagement from './admincuzdan/CardManagement';
import Reports from './admincuzdan/Reports';
import CampaignManagement from './admincuzdan/CampaignManagement';
import BankAccountsManagement from './admincuzdan/BankAccountsManagement';
import FeesLimitsManagement from './admincuzdan/FeesLimitsManagement';
import AuditLogs from './admincuzdan/AuditLogs';
import ServiceManagement from './admincuzdan/ServiceManagement';
import HelpCenterManagement from './admincuzdan/HelpCenterManagement';
import GamePinsManagement from './admincuzdan/GamePinsManagement';
import DonationsManagement from './admincuzdan/DonationsManagement';
import { useAuth } from './contexts/AuthContext';

function PublicRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  
  if (loading) return null;
  
  if (user) {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
}

function MaintenanceWrapper({ children }: { children: React.ReactNode }) {
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [loading, setLoading] = useState(true);
  const location = useLocation();

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;
    
    const unsubscribe = onSnapshot(doc(db, 'system', 'settings'), (doc) => {
      if (doc.exists()) {
        setMaintenanceMode(doc.data().maintenanceMode === true);
      }
      setLoading(false);
    }, (error) => {
      console.error("Firebase connection error:", error);
      setLoading(false); // Stop loading on error
    });

    // Fallback timeout in case Firebase hangs
    timeoutId = setTimeout(() => {
      setLoading(false);
    }, 3000);

    return () => {
      unsubscribe();
      clearTimeout(timeoutId);
    };
  }, []);

  if (loading) return null;

  // Don't block admin routes
  if (location.pathname.startsWith('/admin')) {
    return <>{children}</>;
  }

  if (maintenanceMode) {
    return (
      <div className="min-h-screen bg-[#0E0E0E] flex flex-col items-center justify-center p-6 text-center">
        <span className="material-symbols-outlined text-6xl text-[#FDFF9D] mb-6">build</span>
        <h1 className="text-2xl font-bold text-white mb-2">Bakım Çalışması</h1>
        <p className="text-on-surface-variant max-w-md">
          Sizlere daha iyi hizmet verebilmek için sistemlerimizde kısa süreli bir bakım çalışması yapıyoruz. Lütfen daha sonra tekrar deneyin.
        </p>
      </div>
    );
  }

  return <>{children}</>;
}

export default function App() {
  return (
    <BrowserRouter>
      <MaintenanceWrapper>
        <Routes>
        <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
        <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
        
        <Route element={<ProtectedRoute />}>
          <Route element={<Layout />}>
            <Route path="/" element={<Home />} />
            <Route path="/transactions" element={<Transactions />} />
            <Route path="/cards" element={<Cards />} />
            <Route path="/payments" element={<Payments />} />
            <Route path="/profile" element={<Profile />} />
          </Route>

          {/* Pages without Bottom Nav */}
          <Route path="/send-money" element={<SendMoney />} />
          <Route path="/withdraw" element={<WithdrawMoney />} />
          <Route path="/deposit" element={<DepositMoney />} />
          <Route path="/amount-entry" element={<AmountEntry />} />
          <Route path="/transaction-confirm" element={<TransactionConfirm />} />
          <Route path="/qr-scanner" element={<QRScanner />} />
          <Route path="/notifications" element={<Notifications />} />
          <Route path="/settings" element={<Settings />} />
          <Route path="/bill-payment" element={<BillPayment />} />
          <Route path="/cashback" element={<Cashback />} />
          <Route path="/istanbulkart" element={<Istanbulkart />} />
          <Route path="/request-money" element={<RequestMoney />} />
          <Route path="/find-atm" element={<FindATM />} />
          <Route path="/transaction-detail" element={<TransactionDetail />} />
          <Route path="/help-center" element={<HelpCenter />} />
          <Route path="/verify-account" element={<VerifyAccount />} />
          <Route path="/card-detail" element={<CardDetail />} />
          <Route path="/split-bill" element={<SplitBill />} />
          <Route path="/support-chat" element={<SupportChat />} />
          <Route path="/privacy-settings" element={<PrivacySettings />} />
          <Route path="/limits-and-permissions" element={<LimitsAndPermissions />} />
          <Route path="/game-pins" element={<GamePins />} />
          <Route path="/investment" element={<Investment />} />
          <Route path="/donations" element={<Donations />} />
          <Route path="/search" element={<GlobalSearch />} />
          <Route path="/security-center" element={<SecurityCenter />} />
          <Route path="/apply-card" element={<ApplyCard />} />
          <Route path="/assistant" element={<Assistant />} />
          <Route path="/insurance" element={<Insurance />} />
          <Route path="/bank-transfer-details" element={<BankTransferDetails />} />
          <Route path="/card-deposit" element={<CardDeposit />} />
          <Route path="/atm-deposit" element={<AtmDeposit />} />
          <Route path="/iban-withdrawal" element={<IbanWithdrawal />} />
        </Route>

        {/* Admin Routes */}
        <Route path="/admin/login" element={<AdminLogin />} />
        <Route element={<AdminProtectedRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<UserManagement />} />
            <Route path="/admin/verifications" element={<VerificationManagement />} />
            <Route path="/admin/transactions" element={<TransactionManagement />} />
            <Route path="/admin/cards" element={<CardManagement />} />
            <Route path="/admin/campaigns" element={<CampaignManagement />} />
            <Route path="/admin/game-pins" element={<GamePinsManagement />} />
            <Route path="/admin/donations" element={<DonationsManagement />} />
            <Route path="/admin/bank-accounts" element={<BankAccountsManagement />} />
            <Route path="/admin/fees-limits" element={<FeesLimitsManagement />} />
            <Route path="/admin/support" element={<SupportManagement />} />
            <Route path="/admin/notifications" element={<NotificationManagement />} />
            <Route path="/admin/reports" element={<Reports />} />
            <Route path="/admin/services" element={<ServiceManagement />} />
            <Route path="/admin/help" element={<HelpCenterManagement />} />
            <Route path="/admin/audit-logs" element={<AuditLogs />} />
            <Route path="/admin/settings" element={<AdminSettings />} />
          </Route>
        </Route>
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      </MaintenanceWrapper>
    </BrowserRouter>
  );
}
