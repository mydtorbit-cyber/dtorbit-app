'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { LogOut, User, Lock, Shield, Smartphone, MessageCircle, HelpCircle } from 'lucide-react';

export default function SettingsPage({ user, onLogout }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [telegramUsername, setTelegramUsername] = useState('');

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/settings');
      if (response.ok) {
        const data = await response.json();
        setTelegramUsername(data.settings?.support?.telegramUsername || '');
      }
    } catch (error) {
      console.error('Failed to fetch settings');
    }
  };

  const handlePasswordChange = async (e) => {
    e.preventDefault();

    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match');
      return;
    }

    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/auth/change-password', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ currentPassword, newPassword })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        toast.success('Password changed successfully!');
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
      } else {
        toast.error(data.error || 'Failed to change password');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header - Hidden on mobile (shown in MobileHeader) */}
      <div className="hidden md:block">
        <h1 className="text-3xl font-bold text-white">Settings</h1>
        <p className="text-slate-400 mt-1">Manage your account settings</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-4 md:gap-6">
        {/* Profile Info */}
        <Card className="bg-slate-900/50 border-slate-800 card-hover">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-cyan-500/20 rounded-xl">
                <User className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <CardTitle className="text-white text-lg">Profile</CardTitle>
                <CardDescription className="text-slate-400 text-sm">Your account details</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="bg-slate-800/50 rounded-xl p-4">
              <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Email</p>
              <p className="text-white font-semibold">{user?.email}</p>
            </div>
            <div className="bg-slate-800/50 rounded-xl p-4">
              <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Account Type</p>
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-cyan-400" />
                <p className="text-white font-semibold capitalize">{user?.role}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Change Password */}
        <Card className="bg-slate-900/50 border-slate-800 card-hover">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-500/20 rounded-xl">
                <Lock className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <CardTitle className="text-white text-lg">Security</CardTitle>
                <CardDescription className="text-slate-400 text-sm">Update your password</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <Label className="text-slate-300 text-sm">Current Password</Label>
                <Input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  required
                  className="bg-slate-800 border-slate-700 text-white h-12 text-base rounded-xl"
                  placeholder="Enter current password"
                />
              </div>
              <div>
                <Label className="text-slate-300 text-sm">New Password</Label>
                <Input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                  className="bg-slate-800 border-slate-700 text-white h-12 text-base rounded-xl"
                  placeholder="Enter new password"
                />
              </div>
              <div>
                <Label className="text-slate-300 text-sm">Confirm Password</Label>
                <Input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                  className="bg-slate-800 border-slate-700 text-white h-12 text-base rounded-xl"
                  placeholder="Confirm new password"
                />
              </div>
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 h-12 text-base font-semibold rounded-xl touch-target"
              >
                {loading ? 'Changing...' : 'Update Password'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* App Info Card */}
        <Card className="bg-slate-900/50 border-slate-800 card-hover lg:col-span-2">
          <CardHeader className="pb-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/20 rounded-xl">
                <Smartphone className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <CardTitle className="text-white text-lg">App</CardTitle>
                <CardDescription className="text-slate-400 text-sm">DT Orbit Exchange</CardDescription>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between bg-slate-800/50 rounded-xl p-4">
              <div>
                <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Version</p>
                <p className="text-white font-semibold">1.0.0</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-400 uppercase tracking-wider mb-1">Status</p>
                <p className="text-green-400 font-semibold">Active</p>
              </div>
            </div>
            
            {/* Logout Button - Visible on mobile */}
            {onLogout && (
              <Button
                onClick={onLogout}
                variant="outline"
                className="w-full border-red-500/50 text-red-400 hover:bg-red-500/10 hover:text-red-300 h-12 text-base font-semibold rounded-xl touch-target"
              >
                <LogOut className="w-5 h-5 mr-2" />
                Logout
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Support Contact Card */}
        {telegramUsername && (
          <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/30 lg:col-span-2">
            <CardHeader className="pb-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-blue-500/20 rounded-xl">
                  <HelpCircle className="w-5 h-5 text-blue-400" />
                </div>
                <div>
                  <CardTitle className="text-white text-lg">Need Help?</CardTitle>
                  <CardDescription className="text-slate-400 text-sm">Contact our support team</CardDescription>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <a
                href={`https://t.me/${telegramUsername}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-4 bg-[#0088cc] hover:bg-[#0077b5] rounded-xl p-4 transition-colors active:scale-[0.98]"
              >
                <div className="p-3 bg-white/10 rounded-xl">
                  <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="currentColor">
                    <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/>
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-white font-semibold">Contact on Telegram</p>
                  <p className="text-white/70 text-sm">@{telegramUsername}</p>
                </div>
                <MessageCircle className="w-5 h-5 text-white/50" />
              </a>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
