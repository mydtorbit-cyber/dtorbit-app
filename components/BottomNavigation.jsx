'use client';

import { Home, Wallet, Download, Upload, User, Gift } from 'lucide-react';

export default function BottomNavigation({ activeTab, setActiveTab, isAdmin }) {
  const menuItems = isAdmin ? [
    { id: 'admin-dashboard', icon: Home, label: 'Home' },
    { id: 'admin-transactions', icon: Wallet, label: 'Transactions' },
    { id: 'admin-users', icon: User, label: 'Users' },
  ] : [
    { id: 'dashboard', icon: Home, label: 'Home' },
    { id: 'deposit', icon: Download, label: 'Deposit' },
    { id: 'wallet', icon: Wallet, label: 'Wallet' },
    { id: 'referral', icon: Gift, label: 'Referral' },
    { id: 'settings', icon: User, label: 'Profile' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-slate-900/95 backdrop-blur-lg border-t border-slate-800 z-40 safe-area-bottom md:hidden">
      <div className="flex items-center justify-around px-2 py-1">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          const isReferral = item.id === 'referral';
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`flex flex-col items-center justify-center py-2 px-3 min-w-[56px] rounded-xl transition-all duration-200 ${
                isActive
                  ? isReferral ? 'text-purple-400' : 'text-cyan-400'
                  : 'text-slate-400 active:scale-95'
              }`}
            >
              <div className={`p-2 rounded-xl transition-all duration-200 ${
                isActive 
                  ? isReferral ? 'bg-purple-500/20' : 'bg-cyan-500/20' 
                  : ''
              }`}>
                <Icon className={`w-5 h-5 transition-transform duration-200 ${isActive ? 'scale-110' : ''}`} />
              </div>
              <span className={`text-[10px] font-medium mt-1 transition-colors duration-200 ${
                isActive 
                  ? isReferral ? 'text-purple-400' : 'text-cyan-400' 
                  : 'text-slate-500'
              }`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
