'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  LayoutDashboard, Users, ArrowDownCircle, ArrowUpCircle, 
  Gift, Percent, Wallet, Mail, Shield, Settings, 
  ChevronLeft, ChevronRight, LogOut, Bell, Menu, X,
  User, RefreshCw, Plus, Home, MoreHorizontal
} from 'lucide-react';
import { toast } from 'sonner';

// Desktop menu items
const allMenuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'deposits', label: 'Deposits', icon: ArrowDownCircle, badgeKey: 'pendingDeposits' },
  { id: 'withdrawals', label: 'Withdrawals', icon: ArrowUpCircle, badgeKey: 'pendingWithdrawals' },
  { id: 'referral', label: 'Referral', icon: Gift },
  { id: 'fees', label: 'Fees', icon: Percent },
  { id: 'wallets', label: 'Wallets', icon: Wallet },
  { id: 'logs', label: 'Logs', icon: Shield },
  { id: 'settings', label: 'Settings', icon: Settings },
];

// Mobile bottom nav items (5 max)
const mobileNavItems = [
  { id: 'dashboard', label: 'Home', icon: Home },
  { id: 'deposits', label: 'Deposits', icon: ArrowDownCircle, badgeKey: 'pendingDeposits' },
  { id: 'withdrawals', label: 'Withdraws', icon: ArrowUpCircle, badgeKey: 'pendingWithdrawals' },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'more', label: 'More', icon: MoreHorizontal },
];

// More menu items
const moreMenuItems = [
  { id: 'referral', label: 'Referral System', icon: Gift },
  { id: 'fees', label: 'Fee Settings', icon: Percent },
  { id: 'wallets', label: 'Wallet Addresses', icon: Wallet },
  { id: 'logs', label: 'Security Logs', icon: Shield },
  { id: 'settings', label: 'System Settings', icon: Settings },
];

export default function AdminLayout({ children, activeTab, onTabChange, adminUser, stats, onRefresh }) {
  const router = useRouter();
  const [collapsed, setCollapsed] = useState(false);
  const [moreMenuOpen, setMoreMenuOpen] = useState(false);
  const [showQuickActions, setShowQuickActions] = useState(false);

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    toast.success('Logged out successfully');
    router.push('/admin/login');
  };

  const handleMenuClick = (itemId) => {
    if (itemId === 'more') {
      setMoreMenuOpen(true);
      return;
    }
    if (onTabChange) {
      onTabChange(itemId);
    }
    setMoreMenuOpen(false);
  };

  const getBadgeCount = (badgeKey) => {
    if (!stats || !badgeKey) return 0;
    return stats[badgeKey] || 0;
  };

  const totalPending = (stats?.pendingDeposits || 0) + (stats?.pendingWithdrawals || 0);

  // Get page title
  const getPageTitle = () => {
    const item = allMenuItems.find(m => m.id === activeTab);
    return item?.label || 'Dashboard';
  };

  // Check if current tab is in more menu
  const isInMoreMenu = moreMenuItems.some(m => m.id === activeTab);

  return (
    <div className="min-h-screen bg-[#0a0e17]">
      {/* ===== MOBILE TOP APP BAR ===== */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 h-14 bg-[#0f1419]/95 backdrop-blur-xl border-b border-slate-800/50 px-4 flex items-center justify-between safe-area-top">
        <div className="flex items-center gap-3">
          {/* Back button for sub-pages */}
          {isInMoreMenu && (
            <button 
              onClick={() => onTabChange?.('dashboard')}
              className="p-2 -ml-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
          )}
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg flex items-center justify-center">
              <Shield className="w-4 h-4 text-white" />
            </div>
            <span className="text-white font-semibold">{getPageTitle()}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-1">
          {/* Refresh Button */}
          <button 
            onClick={onRefresh}
            className="p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 active:scale-95 transition-all"
          >
            <RefreshCw className="w-5 h-5" />
          </button>
          
          {/* Notifications */}
          <button className="relative p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 active:scale-95 transition-all">
            <Bell className="w-5 h-5" />
            {totalPending > 0 && (
              <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
            )}
          </button>
          
          {/* Profile/Logout */}
          <button 
            onClick={handleLogout}
            className="p-2.5 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 active:scale-95 transition-all"
          >
            <LogOut className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* ===== DESKTOP SIDEBAR ===== */}
      <aside className={`
        hidden lg:flex fixed z-50 h-screen bg-[#0f1419] border-r border-slate-800/50
        transition-all duration-300 flex-col
        ${collapsed ? 'w-20' : 'w-64'}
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
            className="p-1.5 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
          >
            {collapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
          </button>
        </div>

        {/* Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
          {allMenuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const badgeCount = getBadgeCount(item.badgeKey);
            return (
              <button
                key={item.id}
                onClick={() => handleMenuClick(item.id)}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 relative
                  ${isActive 
                    ? 'bg-gradient-to-r from-orange-500/20 to-red-500/20 text-orange-400 border border-orange-500/30' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }
                  ${collapsed ? 'justify-center' : ''}
                `}
              >
                <div className="relative">
                  <Icon className={`w-5 h-5 flex-shrink-0 ${isActive ? 'text-orange-400' : ''}`} />
                  {collapsed && badgeCount > 0 && (
                    <span className="absolute -top-2 -right-2 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center font-bold">
                      {badgeCount > 9 ? '9+' : badgeCount}
                    </span>
                  )}
                </div>
                {!collapsed && (
                  <>
                    <span className="text-sm font-medium truncate flex-1 text-left">{item.label}</span>
                    {badgeCount > 0 && (
                      <span className="px-2 py-0.5 bg-red-500 rounded-full text-xs text-white font-bold animate-pulse">
                        {badgeCount}
                      </span>
                    )}
                  </>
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
              <button onClick={handleLogout} className="p-2 rounded-lg hover:bg-red-500/20 text-red-400">
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </aside>

      {/* ===== MAIN CONTENT ===== */}
      <main className={`
        min-h-screen 
        pt-14 pb-20 
        lg:pt-0 lg:pb-0
        ${collapsed ? 'lg:ml-20' : 'lg:ml-64'}
        transition-all duration-300
      `}>
        {/* Desktop Header */}
        <header className="hidden lg:flex h-16 bg-[#0f1419]/80 backdrop-blur-xl border-b border-slate-800/50 items-center justify-between px-6 sticky top-0 z-30">
          <div>
            <h1 className="text-lg font-semibold text-white">{getPageTitle()}</h1>
            <p className="text-xs text-slate-500">DT Orbit Exchange Control Panel</p>
          </div>
          <div className="flex items-center gap-2">
            <button 
              onClick={onRefresh}
              className="p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
            <button className="relative p-2 rounded-lg hover:bg-slate-800 text-slate-400 hover:text-white transition-colors">
              <Bell className="w-5 h-5" />
              {totalPending > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
              )}
            </button>
          </div>
        </header>

        {/* Page Content */}
        <div className="p-4 lg:p-6">
          {children}
        </div>
      </main>

      {/* ===== MOBILE BOTTOM NAVIGATION ===== */}
      <nav className="lg:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0f1419]/95 backdrop-blur-xl border-t border-slate-800/50 safe-area-bottom">
        <div className="flex items-center justify-around h-16 px-2">
          {mobileNavItems.map((item) => {
            const Icon = item.icon;
            const isActive = item.id === 'more' ? isInMoreMenu : activeTab === item.id;
            const badgeCount = getBadgeCount(item.badgeKey);
            
            return (
              <button
                key={item.id}
                onClick={() => handleMenuClick(item.id)}
                className={`
                  flex flex-col items-center justify-center gap-1 py-2 px-3 rounded-xl min-w-[64px]
                  transition-all duration-200 active:scale-95
                  ${isActive 
                    ? 'text-orange-400 bg-orange-500/10' 
                    : 'text-slate-500 hover:text-slate-300'
                  }
                `}
              >
                <div className="relative">
                  <Icon className={`w-6 h-6 ${isActive ? 'text-orange-400' : ''}`} />
                  {badgeCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full text-[10px] text-white flex items-center justify-center font-bold">
                      {badgeCount > 9 ? '9+' : badgeCount}
                    </span>
                  )}
                </div>
                <span className="text-[10px] font-medium">{item.label}</span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* ===== MORE MENU BOTTOM SHEET ===== */}
      {moreMenuOpen && (
        <>
          <div 
            className="lg:hidden fixed inset-0 bg-black/60 z-[60]"
            onClick={() => setMoreMenuOpen(false)}
          />
          <div className="lg:hidden fixed bottom-0 left-0 right-0 z-[70] bg-[#0f1419] border-t border-slate-800 rounded-t-3xl safe-area-bottom animate-slideUp">
            <div className="p-4">
              {/* Handle */}
              <div className="w-10 h-1 bg-slate-700 rounded-full mx-auto mb-4"></div>
              
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">More Options</h3>
                <button 
                  onClick={() => setMoreMenuOpen(false)}
                  className="p-2 rounded-lg text-slate-400 hover:bg-slate-800"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-2">
                {moreMenuItems.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      onClick={() => handleMenuClick(item.id)}
                      className={`
                        w-full flex items-center gap-4 p-4 rounded-2xl transition-all
                        active:scale-[0.98]
                        ${isActive 
                          ? 'bg-orange-500/10 text-orange-400 border border-orange-500/30' 
                          : 'bg-slate-800/50 text-slate-300 hover:bg-slate-800'
                        }
                      `}
                    >
                      <div className={`p-3 rounded-xl ${isActive ? 'bg-orange-500/20' : 'bg-slate-700/50'}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <span className="font-medium">{item.label}</span>
                    </button>
                  );
                })}
              </div>

              {/* Logout in More Menu */}
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-4 p-4 rounded-2xl mt-4 bg-red-500/10 text-red-400 active:scale-[0.98] transition-all"
              >
                <div className="p-3 rounded-xl bg-red-500/20">
                  <LogOut className="w-5 h-5" />
                </div>
                <span className="font-medium">Logout</span>
              </button>
            </div>
          </div>
        </>
      )}

      {/* ===== FLOATING ACTION BUTTON (Mobile Only) ===== */}
      <button
        onClick={() => setShowQuickActions(!showQuickActions)}
        className={`
          lg:hidden fixed right-4 bottom-20 z-40 
          w-14 h-14 rounded-full shadow-lg shadow-orange-500/30
          bg-gradient-to-r from-orange-500 to-red-500
          flex items-center justify-center
          active:scale-95 transition-all duration-200
          ${showQuickActions ? 'rotate-45' : ''}
        `}
      >
        <Plus className="w-6 h-6 text-white" />
      </button>

      {/* Quick Actions Menu */}
      {showQuickActions && (
        <>
          <div 
            className="lg:hidden fixed inset-0 z-30"
            onClick={() => setShowQuickActions(false)}
          />
          <div className="lg:hidden fixed right-4 bottom-36 z-40 space-y-2 animate-fadeIn">
            <button
              onClick={() => { onTabChange?.('deposits'); setShowQuickActions(false); }}
              className="flex items-center gap-3 px-4 py-3 bg-green-500/90 rounded-full shadow-lg active:scale-95 transition-all"
            >
              <ArrowDownCircle className="w-5 h-5 text-white" />
              <span className="text-white font-medium text-sm">Deposits</span>
              {stats?.pendingDeposits > 0 && (
                <Badge className="bg-white text-green-600 text-xs">{stats.pendingDeposits}</Badge>
              )}
            </button>
            <button
              onClick={() => { onTabChange?.('withdrawals'); setShowQuickActions(false); }}
              className="flex items-center gap-3 px-4 py-3 bg-red-500/90 rounded-full shadow-lg active:scale-95 transition-all"
            >
              <ArrowUpCircle className="w-5 h-5 text-white" />
              <span className="text-white font-medium text-sm">Withdrawals</span>
              {stats?.pendingWithdrawals > 0 && (
                <Badge className="bg-white text-red-600 text-xs">{stats.pendingWithdrawals}</Badge>
              )}
            </button>
            <button
              onClick={() => { onTabChange?.('users'); setShowQuickActions(false); }}
              className="flex items-center gap-3 px-4 py-3 bg-blue-500/90 rounded-full shadow-lg active:scale-95 transition-all"
            >
              <Users className="w-5 h-5 text-white" />
              <span className="text-white font-medium text-sm">Users</span>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
