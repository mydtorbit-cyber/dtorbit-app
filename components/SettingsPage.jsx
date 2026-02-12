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
      </div>
    </div>
  );
}
