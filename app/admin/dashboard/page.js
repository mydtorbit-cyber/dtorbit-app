'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter } from 'next/navigation';
import { Loader2 } from 'lucide-react';
import { toast, Toaster } from 'sonner';

// Admin Components
import AdminLayout from '@/components/admin/AdminLayout';
import DashboardStats from '@/components/admin/DashboardStats';
import UserManagement from '@/components/admin/UserManagement';
import TransactionManagement from '@/components/admin/TransactionManagement';
import SecurityLogs from '@/components/admin/SecurityLogs';
import BulkMigration from '@/components/admin/BulkMigration';
import { 
  ReferralSettings, 
  FeeSettings, 
  WalletSettings, 
  EmailSettings, 
  SystemSettings,
  SupportSettings
} from '@/components/admin/SettingsComponents';

function AdminDashboardContent() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [loading, setLoading] = useState(true);
  const [adminUser, setAdminUser] = useState(null);
  const [stats, setStats] = useState(null);
  const [settings, setSettings] = useState(null);
  const [updateLoading, setUpdateLoading] = useState(false);

  const getAuthHeaders = () => {
    const token = localStorage.getItem('adminToken');
    return {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`
    };
  };

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (adminUser) {
      fetchStats();
      fetchSettings();
    }
  }, [adminUser, activeTab]);

  const checkAuth = async () => {
    const token = localStorage.getItem('adminToken');
    if (!token) {
      router.push('/admin/login');
      return;
    }

    try {
      const response = await fetch('/api/auth/verify', {
        headers: { 'Authorization': `Bearer ${token}` }
      });

      if (response.ok) {
        const data = await response.json();
        if (data.user?.role === 'admin') {
          setAdminUser(data.user);
        } else {
          router.push('/admin/login');
        }
      } else {
        router.push('/admin/login');
      }
    } catch (error) {
      router.push('/admin/login');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await fetch('/api/admin/stats', {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        setStats(data.stats);
      }
    } catch (error) {
      console.error('Failed to fetch stats');
    }
  };

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/admin/settings/full', {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        setSettings(data.settings);
      }
    } catch (error) {
      console.error('Failed to fetch settings');
    }
  };

  const handleUpdateSettings = async (newSettings) => {
    setUpdateLoading(true);
    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify(newSettings)
      });

      if (response.ok) {
        toast.success('Settings updated successfully');
        fetchSettings();
      } else {
        toast.error('Failed to update settings');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setUpdateLoading(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-[#0a0e17] flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 text-orange-500 animate-spin mx-auto mb-4" />
          <p className="text-slate-400">Loading admin panel...</p>
        </div>
      </div>
    );
  }

  // Render content based on active tab
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardStats stats={stats} onNavigate={setActiveTab} />;
      
      case 'users':
        return <UserManagement getAuthHeaders={getAuthHeaders} />;
      
      case 'migration':
        return <BulkMigration getAuthHeaders={getAuthHeaders} />;
      
      case 'deposits':
        return <TransactionManagement type="deposit" getAuthHeaders={getAuthHeaders} />;
      
      case 'withdrawals':
        return <TransactionManagement type="withdrawal" getAuthHeaders={getAuthHeaders} />;
      
      case 'referral':
        return (
          <ReferralSettings 
            settings={settings} 
            onUpdate={handleUpdateSettings} 
            loading={updateLoading} 
          />
        );
      
      case 'fees':
        return (
          <FeeSettings 
            settings={settings} 
            onUpdate={handleUpdateSettings} 
            loading={updateLoading} 
          />
        );
      
      case 'wallets':
        return (
          <WalletSettings 
            settings={settings} 
            onUpdate={handleUpdateSettings} 
            loading={updateLoading} 
          />
        );
      
      case 'email':
        return <EmailSettings />;
      
      case 'reports':
        return (
          <div className="text-center py-12">
            <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
              <Loader2 className="w-8 h-8 text-slate-500" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Reports & Analytics</h3>
            <p className="text-slate-400">Coming Soon</p>
          </div>
        );
      
      case 'logs':
        return <SecurityLogs getAuthHeaders={getAuthHeaders} />;
      
      case 'settings':
        return (
          <>
            <SystemSettings 
              settings={settings} 
              onUpdate={handleUpdateSettings} 
              loading={updateLoading} 
            />
            <div className="mt-8">
              <SupportSettings 
                settings={settings} 
                onUpdate={handleUpdateSettings} 
                loading={updateLoading} 
              />
            </div>
          </>
        );
      
      default:
        return <DashboardStats stats={stats} onNavigate={setActiveTab} />;
    }
  };

  const handleRefresh = () => {
    fetchStats();
    fetchSettings();
    toast.success('Data refreshed');
  };

  return (
    <AdminLayout 
      activeTab={activeTab} 
      onTabChange={setActiveTab} 
      adminUser={adminUser}
      stats={stats}
      onRefresh={handleRefresh}
    >
      {renderContent()}
    </AdminLayout>
  );
}

export default function AdminDashboardPage() {
  return (
    <>
      <Toaster position="top-right" richColors />
      <Suspense 
        fallback={
          <div className="min-h-screen bg-[#0a0e17] flex items-center justify-center">
            <Loader2 className="w-12 h-12 text-orange-500 animate-spin" />
          </div>
        }
      >
        <AdminDashboardContent />
      </Suspense>
    </>
  );
}
