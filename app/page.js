'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import LandingPage from '@/components/LandingPage';
import AuthScreen from '@/components/AuthScreen';
import ChangePasswordScreen from '@/components/ChangePasswordScreen';
import Sidebar from '@/components/Sidebar';
import BottomNavigation from '@/components/BottomNavigation';
import PWAInstallPrompt from '@/components/PWAInstallPrompt';
import DashboardHome from '@/components/DashboardHome';
import WalletPage from '@/components/WalletPage';
import DepositPage from '@/components/DepositPage';
import WithdrawPage from '@/components/WithdrawPage';
import ReferralPage from '@/components/ReferralPage';
import PayoutMethodsPage from '@/components/PayoutMethodsPage';
import SettingsPage from '@/components/SettingsPage';
import { useAuth } from '@/hooks/useAuth';
import { toast } from 'sonner';
import { Wallet, RefreshCw } from 'lucide-react';

// Loading Skeleton Component
function LoadingSkeleton() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex flex-col items-center justify-center p-4">
      <div className="relative">
        <div className="bg-gradient-to-r from-cyan-500 to-blue-500 p-4 rounded-2xl animate-pulse">
          <Wallet className="w-10 h-10 text-white" />
        </div>
        <div className="absolute inset-0 border-4 border-transparent border-t-cyan-500 rounded-full animate-spin" style={{ width: '80px', height: '80px', top: '-10px', left: '-10px' }}></div>
      </div>
      <h1 className="text-xl font-bold text-white mt-6 gradient-text">DT Orbit</h1>
      <p className="text-slate-400 text-sm mt-2">Loading...</p>
    </div>
  );
}

// Page Wrapper for smooth transitions
function PageWrapper({ children, pageKey }) {
  return (
    <div key={pageKey} className="page-transition w-full h-full">
      {children}
    </div>
  );
}

// Mobile Header Component
function MobileHeader({ activeTab, onRefresh }) {
  const getPageTitle = () => {
    const titles = {
      'dashboard': 'Dashboard',
      'wallet': 'Transaction History',
      'deposit': 'Deposit USDT',
      'withdraw': 'Withdraw INR',
      'referral': 'Referral Program',
      'payout-methods': 'Payout Methods',
      'settings': 'Settings',
      'admin-dashboard': 'Admin Dashboard',
      'admin-transactions': 'Transactions',
      'admin-users': 'Users',
      'admin-settings': 'Settings',
    };
    return titles[activeTab] || 'DT Orbit';
  };

  return (
    <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-lg border-b border-slate-800 px-4 py-3 safe-area-top md:hidden">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-r from-cyan-500 to-blue-500 p-2 rounded-xl">
            <Wallet className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">{getPageTitle()}</h1>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <button 
            onClick={onRefresh}
            className="p-2 text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-slate-800"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}

export default function App() {
  const { isLoggedIn, user, loading, showPasswordChange, setShowPasswordChange, checkAuth, handleLogout } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isTransitioning, setIsTransitioning] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [showAuth, setShowAuth] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' or 'register'

  // Set initial tab based on user role
  useEffect(() => {
    if (user?.role === 'admin') {
      setActiveTab('admin-dashboard');
    } else {
      setActiveTab('dashboard');
    }
  }, [user?.role]);

  // Handle tab change with transition
  const handleTabChange = (newTab) => {
    if (newTab === activeTab) return;
    setIsTransitioning(true);
    setTimeout(() => {
      setActiveTab(newTab);
      setIsTransitioning(false);
    }, 100);
  };

  // Handle refresh
  const handleRefresh = () => {
    setRefreshKey(prev => prev + 1);
  };

  // Handle opening auth screen
  const handleOpenLogin = () => {
    setAuthMode('login');
    setShowAuth(true);
  };

  const handleOpenRegister = () => {
    setAuthMode('register');
    setShowAuth(true);
  };

  const handleAuthSuccess = () => {
    setShowAuth(false);
    checkAuth();
  };

  const logout = () => {
    handleLogout();
    setShowAuth(false);
    toast.success('Logged out successfully');
  };

  if (loading) {
    return <LoadingSkeleton />;
  }

  // Show Landing Page if not logged in and auth screen not open
  if (!isLoggedIn && !showAuth) {
    return (
      <>
        <LandingPage 
          onLogin={handleOpenLogin} 
          onRegister={handleOpenRegister} 
        />
        <PWAInstallPrompt />
      </>
    );
  }

  // Show Auth Screen when user clicks login/register
  if (!isLoggedIn && showAuth) {
    return (
      <>
        <AuthScreen 
          onLoginSuccess={handleAuthSuccess} 
          initialMode={authMode}
          onBack={() => setShowAuth(false)}
        />
        <PWAInstallPrompt />
      </>
    );
  }

  if (showPasswordChange && user?.forcePasswordChange) {
    return <ChangePasswordScreen onSuccess={() => { setShowPasswordChange(false); checkAuth(); }} />;
  }

  // Redirect admin users to proper admin panel
  const isAdmin = user?.role === 'admin';
  if (isAdmin) {
    // Clear user token and redirect to admin login
    localStorage.removeItem('token');
    window.location.href = '/admin/login';
    return <LoadingSkeleton />;
  }

  // Render page content based on active tab
  const renderPageContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardHome key={refreshKey} onNavigate={handleTabChange} />;
      case 'wallet':
        return <WalletPage key={refreshKey} onNavigate={handleTabChange} />;
      case 'deposit':
        return <DepositPage key={refreshKey} onSuccess={() => { handleTabChange('wallet'); }} />;
      case 'withdraw':
        return <WithdrawPage key={refreshKey} onNavigate={handleTabChange} onSuccess={() => { handleTabChange('wallet'); }} />;
      case 'referral':
        return <ReferralPage key={refreshKey} />;
      case 'payout-methods':
        return <PayoutMethodsPage key={refreshKey} />;
      case 'settings':
        return <SettingsPage user={user} onLogout={logout} />;
      default:
        return <DashboardHome key={refreshKey} onNavigate={handleTabChange} />;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">
      {/* Desktop Sidebar - Hidden on mobile */}
      <div className="hidden md:block fixed left-0 top-0 h-full z-40">
        <Sidebar activeTab={activeTab} setActiveTab={handleTabChange} user={user} onLogout={logout} />
      </div>

      {/* Mobile Header */}
      <MobileHeader activeTab={activeTab} onRefresh={handleRefresh} />

      {/* Main Content */}
      <main className={`
        md:ml-64 
        min-h-screen 
        pb-nav 
        md:pb-8
        ${isTransitioning ? 'opacity-50' : 'opacity-100'}
        transition-opacity duration-150
      `}>
        <div className="p-4 md:p-8">
          <PageWrapper pageKey={activeTab}>
            {renderPageContent()}
          </PageWrapper>
        </div>
      </main>

      {/* Mobile Bottom Navigation */}
      <BottomNavigation 
        activeTab={activeTab} 
        setActiveTab={handleTabChange} 
        isAdmin={isAdmin}
      />

      {/* PWA Install Prompt */}
      <PWAInstallPrompt />
    </div>
  );
}
