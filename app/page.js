'use client';

import { useState } from 'react';
import AuthScreen from '@/components/AuthScreen';
import ChangePasswordScreen from '@/components/ChangePasswordScreen';
import UserDashboard from '@/components/UserDashboard';
import AdminDashboard from '@/components/AdminDashboard';
import { useAuth } from '@/hooks/useAuth';

export default function App() {
  const { isLoggedIn, user, loading, showPasswordChange, setShowPasswordChange, checkAuth, handleLogout } = useAuth();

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

  if (user?.role === 'admin') {
    return <AdminDashboard user={user} onLogout={handleLogout} />;
  }

  return <UserDashboard user={user} onLogout={handleLogout} />;
}