'use client';

import { useState, useEffect } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  LayoutDashboard, Users, ArrowDownCircle, ArrowUpCircle, 
  Gift, Percent, Wallet, Mail, Shield, Settings, 
  ChevronLeft, ChevronRight, LogOut, Bell, Menu,
  User, Activity, FileText, TrendingUp
} from 'lucide-react';
import { toast } from 'sonner';

const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, path: '/admin/dashboard' },
  { id: 'users', label: 'Users', icon: Users, path: '/admin/dashboard?tab=users' },
  { id: 'deposits', label: 'Deposits', icon: ArrowDownCircle, path: '/admin/dashboard?tab=deposits' },
  { id: 'withdrawals', label: 'Withdrawals', icon: ArrowUpCircle, path: '/admin/dashboard?tab=withdrawals' },
  { id: 'referral', label: 'Referral System', icon: Gift, path: '/admin/dashboard?tab=referral' },
  { id: 'fees', label: 'Fee Settings', icon: Percent, path: '/admin/dashboard?tab=fees' },
  { id: 'wallets', label: 'Wallet Addresses', icon: Wallet, path: '/admin/dashboard?tab=wallets' },
  { id: 'email', label: 'Email Settings', icon: Mail, path: '/admin/dashboard?tab=email' },
  { id: 'reports', label: 'Reports', icon: TrendingUp, path: '/admin/dashboard?tab=reports' },
  { id: 'logs', label: 'Security Logs', icon: Shield, path: '/admin/dashboard?tab=logs' },
  { id: 'settings', label: 'System Settings', icon: Settings, path: '/admin/dashboard?tab=settings' },
];

export default function AdminLayout({ children, activeTab, onTabChange, adminUser }) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    toast.success('Logged out successfully');
    router.push('/admin/login');
  };

  const handleMenuClick = (item) => {
    if (onTabChange) {
      onTabChange(item.id);
    }
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#0a0e17] flex">
      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside className={`
        fixed lg:relative z-50 h-screen bg-[#0f1419] border-r border-slate-800/50
        transition-all duration-300 flex flex-col
        ${collapsed ? 'w-20' : 'w-64'}
        ${mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800/50">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <span className="text-white font-bold">Admin Panel</span>
            </div>
          )}
          {collapsed && (
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center mx-auto">
              <Shield className="w-6 h-6 text-white" />
            </div>
          )}
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="hidden lg:flex p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => handleMenuClick(item)}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200
                  ${isActive 
                    ? 'bg-gradient-to-r from-orange-500/20 to-red-500/20 text-orange-400 border border-orange-500/30' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }
                  ${collapsed ? 'justify-center' : ''}
                `}
                title={collapsed ? item.label : undefined}
              >
                <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-orange-400' : ''}`} />
                {!collapsed && (
                  <span className="text-sm font-medium truncate">{item.label}</span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Admin Info */}
        {!collapsed && (
          <div className="p-4 border-t border-slate-800/50">
            <div className="flex items-center gap-3 p-3 bg-slate-800/30 rounded-lg">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">Admin</p>
                <p className="text-xs text-slate-500 truncate">{adminUser?.email}</p>
              </div>
            </div>
          </div>
        )}
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Top Bar */}
        <header className="h-16 bg-[#0f1419]/80 backdrop-blur-xl border-b border-slate-800/50 flex items-center justify-between px-4 lg:px-6 sticky top-0 z-30">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 rounded-lg hover:bg-slate-800 text-slate-400"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-lg font-semibold text-white capitalize">
                {activeTab === 'dashboard' ? 'Dashboard Overview' : menuItems.find(m => m.id === activeTab)?.label || 'Admin'}
              </h1>
              <p className="text-xs text-slate-500 hidden sm:block">DT Orbit Exchange Control Panel</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Notifications */}
            <button className="relative p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors">
              <Bell className="w-5 h-5" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-orange-500 rounded-full"></span>
            </button>

            {/* Admin Profile Dropdown */}
            <div className="hidden sm:flex items-center gap-3 ml-2 pl-4 border-l border-slate-800">
              <div className="text-right">
                <p className="text-sm font-medium text-white">Admin</p>
                <p className="text-xs text-slate-500">{adminUser?.email?.substring(0, 15)}...</p>
              </div>
              <div className="w-9 h-9 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
            </div>

            {/* Logout */}
            <Button
              onClick={handleLogout}
              variant="ghost"
              size="sm"
              className="text-red-400 hover:text-red-300 hover:bg-red-500/10 ml-2"
            >
              <LogOut className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Logout</span>
            </Button>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
