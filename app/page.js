'use client';

import { useState } from 'react';
import AuthScreen from '@/components/AuthScreen';
import ChangePasswordScreen from '@/components/ChangePasswordScreen';
import Sidebar from '@/components/Sidebar';
import DashboardHome from '@/components/DashboardHome';
import WalletPage from '@/components/WalletPage';
import DepositPage from '@/components/DepositPage';
import WithdrawPage from '@/components/WithdrawPage';
import PayoutMethodsPage from '@/components/PayoutMethodsPage';
import SettingsPage from '@/components/SettingsPage';
import AdminDashboard from '@/components/AdminDashboard';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';

export default function App() {
  const { isLoggedIn, user, loading, showPasswordChange, setShowPasswordChange, checkAuth, handleLogout } = useAuth();
  const [activeTab, setActiveTab] = useState(user?.role === 'admin' ? 'admin-dashboard' : 'dashboard');

  const logout = () => {
    handleLogout();
    toast.success('Logged out successfully');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return <AuthScreen onLoginSuccess={checkAuth} />;
  }

  if (showPasswordChange && user?.forcePasswordChange) {
    return <ChangePasswordScreen onSuccess={() => { setShowPasswordChange(false); checkAuth(); }} />;
  }

  // Admin Dashboard
  if (user?.role === 'admin') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} user={user} onLogout={logout} />
        <div className="flex-1 p-8 overflow-auto">
          <AdminDashboard />
        </div>
      </div>
    );
  }

  // User Dashboard with Wallet System
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} user={user} onLogout={logout} />
      <div className="flex-1 p-8 overflow-auto">
        {activeTab === 'dashboard' && <DashboardHome />}
        {activeTab === 'wallet' && <WalletPage />}
        {activeTab === 'deposit' && <DepositPage />}
        {activeTab === 'withdraw' && <WithdrawPage />}
        {activeTab === 'payout-methods' && <PayoutMethodsPage />}
        {activeTab === 'settings' && <SettingsPage user={user} />}
      </div>
    </div>
  );
}