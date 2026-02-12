'use client';

import { useState } from 'react';
import { Home, Wallet, Download, Upload, CreditCard, Settings, BarChart3, FileText, Users, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function Sidebar({ activeTab, setActiveTab, user, onLogout }) {
  const isAdmin = user?.role === 'admin';

  const userMenuItems = [
    { id: 'dashboard', icon: Home, label: 'Dashboard' },
    { id: 'wallet', icon: Wallet, label: 'Wallet' },
    { id: 'deposit', icon: Download, label: 'Deposit' },
    { id: 'withdraw', icon: Upload, label: 'Withdraw' },
    { id: 'payout-methods', icon: CreditCard, label: 'Payout Methods' },
    { id: 'settings', icon: Settings, label: 'Settings' },
  ];

  const adminMenuItems = [
    { id: 'admin-dashboard', icon: BarChart3, label: 'Dashboard' },
    { id: 'admin-transactions', icon: FileText, label: 'Transactions' },
    { id: 'admin-users', icon: Users, label: 'Users' },
    { id: 'admin-settings', icon: Settings, label: 'Settings' },
  ];

  const menuItems = isAdmin ? adminMenuItems : userMenuItems;

  return (
    <div className="w-64 bg-slate-900 border-r border-slate-800 h-screen flex flex-col">
      {/* Logo */}
      <div className="p-6 border-b border-slate-800">
        <div className="flex items-center gap-3">
          <div className="bg-gradient-to-r from-cyan-500 to-blue-500 p-2 rounded-xl">
            <Wallet className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-lg font-bold text-white">DT Orbit</h1>
            <p className="text-xs text-slate-400">{isAdmin ? 'Admin Panel' : 'Exchange'}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-500 text-white'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="font-medium">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* User Info & Logout */}
      <div className="p-4 border-t border-slate-800">
        <div className="mb-3">
          <p className="text-xs text-slate-400">Logged in as</p>
          <p className="text-sm text-white truncate">{user?.email}</p>
        </div>
        <Button
          onClick={onLogout}
          variant="outline"
          className="w-full border-slate-700 text-slate-300 hover:bg-slate-800"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </Button>
      </div>
    </div>
  );
}