'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  LayoutDashboard, Users, ArrowDownCircle, ArrowUpCircle, 
  Gift, Percent, Wallet, Shield, Settings, 
  ChevronLeft, ChevronRight, LogOut, Bell, Menu, X,
  User, RefreshCw, Plus, Home, MoreHorizontal, Activity
} from 'lucide-react';
import { toast } from 'sonner';

// Full menu items
const menuItems = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'deposits', label: 'Deposits', icon: ArrowDownCircle, badgeKey: 'pendingDeposits' },
  { id: 'withdrawals', label: 'Withdrawals', icon: ArrowUpCircle, badgeKey: 'pendingWithdrawals' },
  { id: 'referral', label: 'Referral System', icon: Gift },
  { id: 'fees', label: 'Fee Settings', icon: Percent },
  { id: 'wallets', label: 'Wallet Addresses', icon: Wallet },
  { id: 'logs', label: 'Security Logs', icon: Shield },
  { id: 'settings', label: 'System Settings', icon: Settings },
];

// Mobile bottom nav (5 items max)
const mobileNavItems = [
  { id: 'dashboard', label: 'Home', icon: Home },
  { id: 'deposits', label: 'Deposits', icon: ArrowDownCircle, badgeKey: 'pendingDeposits' },
  { id: 'withdrawals', label: 'Withdraws', icon: ArrowUpCircle, badgeKey: 'pendingWithdrawals' },
  { id: 'users', label: 'Users', icon: Users },
  { id: 'more', label: 'More', icon: MoreHorizontal },
];

// More menu items (for mobile sheet)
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
  const [isMobile, setIsMobile] = useState(false);

  // Detect screen size
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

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
    onTabChange?.(itemId);
    setMoreMenuOpen(false);
    setShowQuickActions(false);
  };

  const getBadgeCount = (badgeKey) => {
    if (!stats || !badgeKey) return 0;
    return stats[badgeKey] || 0;
  };

  const totalPending = (stats?.pendingDeposits || 0) + (stats?.pendingWithdrawals || 0);
  const isInMoreMenu = moreMenuItems.some(m => m.id === activeTab);

  const getPageTitle = () => {
    const item = menuItems.find(m => m.id === activeTab);
    return item?.label || 'Dashboard';
  };

  return (
    <div className="min-h-screen bg-[#0a0e17]">
      {/* ========================================
          DESKTOP LAYOUT (md and above)
          ======================================== */}
      
      {/* Desktop Sidebar */}
      <aside className={`
        hidden md:flex fixed z-50 h-screen bg-[#0f1419] border-r border-slate-800/50
        transition-all duration-300 flex-col
        ${collapsed ? 'w-20' : 'w-64'}
      `}>
        {/* Logo */}
        <div className="h-16 flex items-center justify-between px-4 border-b border-slate-800/50">
          {!collapsed && (
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="text-white font-bold">Admin Panel</span>
                <p className="text-[10px] text-slate-500">DT Orbit Exchange</p>
              </div>
            </div>
          )}
          {collapsed && (
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center mx-auto">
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

        {/* Desktop Navigation */}
        <nav className="flex-1 overflow-y-auto py-4 px-2 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            const badgeCount = getBadgeCount(item.badgeKey);
            return (
              <button
                key={item.id}
                onClick={() => handleMenuClick(item.id)}
                className={`
                  w-full flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 relative
                  ${isActive 
                    ? 'bg-gradient-to-r from-orange-500/20 to-red-500/20 text-orange-400 border border-orange-500/30' 
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }
                  ${collapsed ? 'justify-center' : ''}
                `}
                title={collapsed ? item.label : undefined}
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

        {/* Desktop Admin Info */}
        {!collapsed && (
          <div className="p-4 border-t border-slate-800/50">
            <div className="flex items-center gap-3 p-3 bg-slate-800/30 rounded-xl">
              <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-full flex items-center justify-center">
                <User className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-white truncate">Administrator</p>
                <p className="text-xs text-slate-500 truncate">{adminUser?.email}</p>
              </div>
              <button 
                onClick={handleLogout} 
                className="p-2 rounded-lg hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors"
                title="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        {collapsed && (
          <div className="p-2 border-t border-slate-800/50">
            <button 
              onClick={handleLogout} 
              className="w-full p-3 rounded-xl hover:bg-red-500/20 text-slate-400 hover:text-red-400 transition-colors flex items-center justify-center"
              title="Logout"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        )}
      </aside>

      {/* Desktop Header */}
      <header className={`
        hidden md:flex fixed top-0 right-0 z-40 h-16 
        bg-[#0f1419]/90 backdrop-blur-xl border-b border-slate-800/50 
        items-center justify-between px-6
        transition-all duration-300
        ${collapsed ? 'left-20' : 'left-64'}
      `}>
        <div>
          <h1 className="text-xl font-bold text-white">{getPageTitle()}</h1>
          <p className="text-xs text-slate-500">Manage your exchange platform</p>
        </div>
        
        <div className="flex items-center gap-3">
          {/* Quick Stats */}
          <div className="hidden lg:flex items-center gap-4 mr-4">
            <div className="flex items-center gap-2 text-sm">
              <Activity className="w-4 h-4 text-green-400" />
              <span className="text-slate-400">Active</span>
            </div>
          </div>

          {/* Refresh */}
          <button 
            onClick={onRefresh}
            className="p-2.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors"
            title="Refresh Data"
          >
            <RefreshCw className="w-5 h-5" />
          </button>

          {/* Notifications */}
          <button className="relative p-2.5 rounded-xl hover:bg-slate-800 text-slate-400 hover:text-white transition-colors">
            <Bell className="w-5 h-5" />
            {totalPending > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full animate-pulse"></span>
            )}
          </button>

          {/* Admin Profile */}
          <div className="flex items-center gap-3 ml-2 pl-4 border-l border-slate-800">
            <div className="text-right hidden lg:block">
              <p className="text-sm font-medium text-white">Admin</p>
              <p className="text-xs text-slate-500">{adminUser?.email?.substring(0, 20)}</p>
            </div>
            <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl flex items-center justify-center">
              <User className="w-5 h-5 text-white" />
            </div>
          </div>
        </div>
      </header>

      {/* ========================================
          MOBILE LAYOUT (below md)
          ======================================== */}

      {/* Mobile Top App Bar */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-50 safe-area-top">
        <div className="h-14 bg-[#0f1419]/95 backdrop-blur-xl border-b border-slate-800/50 px-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            {isInMoreMenu && (
              <button 
                onClick={() => onTabChange?.('dashboard')}
                className="p-2 -ml-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 active:scale-95 transition-all"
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
            <button 
              onClick={onRefresh}
              className="p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 active:scale-95 transition-all"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
            
            <button className="relative p-2.5 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 active:scale-95 transition-all">
              <Bell className="w-5 h-5" />
              {totalPending > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full animate-pulse"></span>
              )}
            </button>
            
            <button 
              onClick={handleLogout}
              className="p-2.5 rounded-xl text-slate-400 hover:text-red-400 hover:bg-red-500/10 active:scale-95 transition-all"
            >
              <LogOut className="w-5 h-5" />
            </button>
          </div>
        </div>
      </header>

      {/* ========================================
          MAIN CONTENT AREA
          ======================================== */}
      <main className={`
        min-h-screen transition-all duration-300
        pt-14 pb-20 md:pt-16 md:pb-6
        md:${collapsed ? 'ml-20' : 'ml-64'}
        ${collapsed ? 'md:ml-20' : 'md:ml-64'}
      `}>
        <div className="p-4 md:p-6">
          {children}
        </div>
      </main>

      {/* ========================================
          MOBILE BOTTOM NAVIGATION
          ======================================== */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-[#0f1419]/95 backdrop-blur-xl border-t border-slate-800/50 safe-area-bottom">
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
                  flex flex-col items-center justify-center gap-1 py-2 px-3 rounded-xl min-w-[60px]
                  transition-all duration-200 active:scale-95
                  ${isActive 
                    ? 'text-orange-400 bg-orange-500/10' 
                    : 'text-slate-500 hover:text-slate-300'
                  }
                `}
              >
                <div className="relative">
                  <Icon className="w-6 h-6" />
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

      {/* Mobile More Menu Sheet */}
      {moreMenuOpen && (
        <>
          <div 
            className="md:hidden fixed inset-0 bg-black/60 z-[60]"
            onClick={() => setMoreMenuOpen(false)}
          />
          <div className="md:hidden fixed bottom-0 left-0 right-0 z-[70] bg-[#0f1419] border-t border-slate-800 rounded-t-3xl safe-area-bottom animate-slideUp">
            <div className="p-4">
              <div className="w-10 h-1 bg-slate-700 rounded-full mx-auto mb-4"></div>
              
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold text-white">More Options</h3>
                <button 
                  onClick={() => setMoreMenuOpen(false)}
                  className="p-2 rounded-xl text-slate-400 hover:bg-slate-800"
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
                        w-full flex items-center gap-4 p-4 rounded-2xl transition-all active:scale-[0.98]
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

      {/* Mobile FAB */}
      <button
        onClick={() => setShowQuickActions(!showQuickActions)}
        className={`
          md:hidden fixed right-4 bottom-20 z-40 
          w-14 h-14 rounded-full shadow-lg shadow-orange-500/30
          bg-gradient-to-r from-orange-500 to-red-500
          flex items-center justify-center
          active:scale-95 transition-all duration-200
          ${showQuickActions ? 'rotate-45' : ''}
        `}
      >
        <Plus className="w-6 h-6 text-white" />
      </button>

      {showQuickActions && (
        <>
          <div 
            className="md:hidden fixed inset-0 z-30"
            onClick={() => setShowQuickActions(false)}
          />
          <div className="md:hidden fixed right-4 bottom-36 z-40 space-y-2 animate-fadeIn">
            <button
              onClick={() => { onTabChange?.('deposits'); setShowQuickActions(false); }}
              className="flex items-center gap-3 px-4 py-3 bg-green-500 rounded-full shadow-lg active:scale-95 transition-all"
            >
              <ArrowDownCircle className="w-5 h-5 text-white" />
              <span className="text-white font-medium text-sm">Deposits</span>
              {stats?.pendingDeposits > 0 && (
                <Badge className="bg-white text-green-600 text-xs">{stats.pendingDeposits}</Badge>
              )}
            </button>
            <button
              onClick={() => { onTabChange?.('withdrawals'); setShowQuickActions(false); }}
              className="flex items-center gap-3 px-4 py-3 bg-red-500 rounded-full shadow-lg active:scale-95 transition-all"
            >
              <ArrowUpCircle className="w-5 h-5 text-white" />
              <span className="text-white font-medium text-sm">Withdrawals</span>
              {stats?.pendingWithdrawals > 0 && (
                <Badge className="bg-white text-red-600 text-xs">{stats.pendingWithdrawals}</Badge>
              )}
            </button>
          </div>
        </>
      )}
    </div>
  );
}
