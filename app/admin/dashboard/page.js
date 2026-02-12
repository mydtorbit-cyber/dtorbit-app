'use client';

import { useState, useEffect, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { 
  Shield, Clock, CheckCircle, XCircle, RefreshCw, LogOut, 
  Settings, LayoutDashboard, FileText, Users, Loader2,
  ArrowDownRight, ArrowUpRight, Wallet, TrendingUp, Gift, Percent, IndianRupee
} from 'lucide-react';
import { toast } from 'sonner';
import { Switch } from '@/components/ui/switch';

// Password Change Modal Component
function PasswordChangeModal({ isOpen, onSuccess }) {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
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
      const token = localStorage.getItem('adminToken');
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
        localStorage.setItem('adminToken', data.token);
        toast.success('Password changed successfully!');
        onSuccess();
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
    <Dialog open={isOpen}>
      <DialogContent className="bg-slate-900 border-slate-800 sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="text-white">Change Password Required</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label className="text-slate-300">Current Password</Label>
            <Input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              required
              className="bg-slate-800 border-slate-700 text-white"
            />
          </div>
          <div>
            <Label className="text-slate-300">New Password</Label>
            <Input
              type="password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              required
              className="bg-slate-800 border-slate-700 text-white"
            />
          </div>
          <div>
            <Label className="text-slate-300">Confirm New Password</Label>
            <Input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="bg-slate-800 border-slate-700 text-white"
            />
          </div>
          <Button
            type="submit"
            disabled={loading}
            className="w-full bg-gradient-to-r from-red-500 to-orange-500"
          >
            {loading ? 'Changing...' : 'Change Password'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// Main Dashboard Content
function AdminDashboardContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [settings, setSettings] = useState(null);
  const [users, setUsers] = useState([]);
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedTx, setSelectedTx] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [showPasswordChange, setShowPasswordChange] = useState(false);
  const [adminUser, setAdminUser] = useState(null);

  // Settings state
  const [usdtBuyRate, setUsdtBuyRate] = useState('');
  const [minWithdrawal, setMinWithdrawal] = useState('');
  const [maxWithdrawal, setMaxWithdrawal] = useState('');
  const [trc20Wallet, setTrc20Wallet] = useState('');
  const [bep20Wallet, setBep20Wallet] = useState('');

  // Referral Settings state
  const [referralEnabled, setReferralEnabled] = useState(true);
  const [referralCommissionType, setReferralCommissionType] = useState('percentage');
  const [referralCommissionValue, setReferralCommissionValue] = useState('5');
  const [referralMinWithdrawal, setReferralMinWithdrawal] = useState('100');

  // Deposit Fee Settings state
  const [depositFeeEnabled, setDepositFeeEnabled] = useState(true);
  const [depositFeeThreshold, setDepositFeeThreshold] = useState('500');
  const [depositFeeAmount, setDepositFeeAmount] = useState('1.5');
  const [depositMinAmount, setDepositMinAmount] = useState('2');

  // Approval dialog state
  const [approvalNote, setApprovalNote] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');

  // Check authentication
  useEffect(() => {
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

        if (!response.ok) {
          localStorage.removeItem('adminToken');
          router.push('/admin/login');
          return;
        }

        const data = await response.json();
        if (data.user?.role !== 'admin') {
          localStorage.removeItem('adminToken');
          toast.error('Access denied. Admin only.');
          router.push('/');
          return;
        }

        setAdminUser(data.user);
        
        // Check if password change is required
        if (searchParams.get('changePassword') === 'true' || data.user.forcePasswordChange) {
          setShowPasswordChange(true);
        }

        setCheckingAuth(false);
      } catch (error) {
        localStorage.removeItem('adminToken');
        router.push('/admin/login');
      }
    };

    checkAuth();
  }, [router, searchParams]);

  // Fetch data based on active tab
  useEffect(() => {
    if (checkingAuth) return;
    
    if (activeTab === 'dashboard') {
      fetchStats();
    } else if (activeTab === 'transactions') {
      fetchTransactions();
    } else if (activeTab === 'settings') {
      fetchSettings();
    } else if (activeTab === 'users') {
      fetchUsers();
    }
  }, [activeTab, typeFilter, statusFilter, checkingAuth]);

  const getAuthHeaders = () => ({
    'Authorization': `Bearer ${localStorage.getItem('adminToken')}`,
    'Content-Type': 'application/json'
  });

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
      toast.error('Failed to load stats');
    }
  };

  const fetchTransactions = async () => {
    setLoading(true);
    try {
      let url = '/api/admin/transactions?';
      if (typeFilter !== 'all') url += `type=${typeFilter}&`;
      if (statusFilter !== 'all') url += `status=${statusFilter}`;

      const response = await fetch(url, {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        setTransactions(data.transactions || []);
      }
    } catch (error) {
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/admin/settings/full', {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        const s = data.settings;
        setSettings(s);
        setUsdtBuyRate(s?.usdtBuyRate || '');
        setMinWithdrawal(s?.minWithdrawal || '');
        setMaxWithdrawal(s?.maxWithdrawal || '');
        setTrc20Wallet(s?.walletAddresses?.TRC20 || '');
        setBep20Wallet(s?.walletAddresses?.BEP20 || '');
        // Referral settings
        setReferralEnabled(s?.referral?.enabled ?? true);
        setReferralCommissionType(s?.referral?.commissionType || 'percentage');
        setReferralCommissionValue(s?.referral?.commissionValue?.toString() || '5');
        setReferralMinWithdrawal(s?.referral?.minWithdrawal?.toString() || '100');
        // Deposit fee settings
        setDepositFeeEnabled(s?.depositFee?.enabled ?? true);
        setDepositFeeThreshold(s?.depositFee?.threshold?.toString() || '500');
        setDepositFeeAmount(s?.depositFee?.feeAmount?.toString() || '1.5');
        setDepositMinAmount(s?.depositFee?.minDeposit?.toString() || '2');
      }
    } catch (error) {
      toast.error('Failed to load settings');
    }
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/users', {
        headers: getAuthHeaders()
      });
      if (response.ok) {
        const data = await response.json();
        setUsers(data.users || []);
      }
    } catch (error) {
      toast.error('Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateSettings = async () => {
    try {
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          usdtBuyRate: parseFloat(usdtBuyRate),
          minWithdrawal: parseFloat(minWithdrawal),
          maxWithdrawal: parseFloat(maxWithdrawal),
          walletAddresses: {
            TRC20: trc20Wallet,
            BEP20: bep20Wallet
          },
          referral: {
            enabled: referralEnabled,
            commissionType: referralCommissionType,
            commissionValue: parseFloat(referralCommissionValue),
            minWithdrawal: parseFloat(referralMinWithdrawal)
          },
          depositFee: {
            enabled: depositFeeEnabled,
            threshold: parseFloat(depositFeeThreshold),
            feeAmount: parseFloat(depositFeeAmount),
            minDeposit: parseFloat(depositMinAmount)
          }
        })
      });

      if (response.ok) {
        toast.success('Settings updated successfully');
        fetchSettings();
      } else {
        toast.error('Failed to update settings');
      }
    } catch (error) {
      toast.error('Something went wrong');
    }
  };

  const handleApprove = async () => {
    if (!selectedTx) return;
    
    try {
      const endpoint = selectedTx.type === 'deposit' 
        ? '/api/admin/deposit/approve'
        : '/api/admin/withdrawal/approve';

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          transactionId: selectedTx._id,
          adminNote: approvalNote
        })
      });

      if (response.ok) {
        toast.success(`${selectedTx.type === 'deposit' ? 'Deposit' : 'Withdrawal'} approved`);
        setSelectedTx(null);
        setApprovalNote('');
        fetchTransactions();
        fetchStats();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to approve');
      }
    } catch (error) {
      toast.error('Something went wrong');
    }
  };

  const handleReject = async () => {
    if (!selectedTx || !rejectionReason) {
      toast.error('Please provide a rejection reason');
      return;
    }
    
    try {
      const endpoint = selectedTx.type === 'deposit' 
        ? '/api/admin/deposit/reject'
        : '/api/admin/withdrawal/reject';

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          transactionId: selectedTx._id,
          rejectionReason
        })
      });

      if (response.ok) {
        toast.success(`${selectedTx.type === 'deposit' ? 'Deposit' : 'Withdrawal'} rejected`);
        setSelectedTx(null);
        setRejectionReason('');
        fetchTransactions();
        fetchStats();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to reject');
      }
    } catch (error) {
      toast.error('Something went wrong');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('adminToken');
    toast.success('Logged out successfully');
    router.push('/admin/login');
  };

  const getStatusBadge = (status) => {
    const configs = {
      pending: { color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20', icon: Clock },
      completed: { color: 'bg-green-500/10 text-green-400 border-green-500/20', icon: CheckCircle },
      rejected: { color: 'bg-red-500/10 text-red-400 border-red-500/20', icon: XCircle }
    };
    const config = configs[status] || configs.pending;
    const Icon = config.icon;
    return (
      <Badge className={`${config.color} border`}>
        <Icon className="w-3 h-3 mr-1" />
        {status.toUpperCase()}
      </Badge>
    );
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount || 0);
  };

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-8 h-8 text-red-500 animate-spin mx-auto" />
          <p className="text-slate-400 mt-4">Verifying admin access...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">
      {/* Password Change Modal */}
      <PasswordChangeModal 
        isOpen={showPasswordChange} 
        onSuccess={() => {
          setShowPasswordChange(false);
          router.replace('/admin/dashboard');
        }} 
      />

      {/* Header */}
      <header className="sticky top-0 z-30 bg-slate-900/95 backdrop-blur-lg border-b border-slate-800 px-4 py-3">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-red-500 to-orange-500 p-2 rounded-xl">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">Admin Panel</h1>
              <p className="text-xs text-slate-400">{adminUser?.email}</p>
            </div>
          </div>
          <Button
            onClick={handleLogout}
            variant="ghost"
            className="text-red-400 hover:text-red-300 hover:bg-red-500/10"
          >
            <LogOut className="w-5 h-5 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      {/* Navigation Tabs */}
      <div className="border-b border-slate-800 bg-slate-900/50">
        <div className="max-w-7xl mx-auto px-4">
          <nav className="flex gap-1 overflow-x-auto">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
              { id: 'transactions', label: 'Transactions', icon: FileText },
              { id: 'users', label: 'Users', icon: Users },
              { id: 'settings', label: 'Settings', icon: Settings },
            ].map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-3 font-medium transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'text-red-400 border-b-2 border-red-400'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto p-4 md:p-6">
        {/* Dashboard Tab */}
        {activeTab === 'dashboard' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-white">Overview</h2>
              <Button onClick={fetchStats} variant="outline" size="sm" className="border-slate-700">
                <RefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </Button>
            </div>

            {stats && (
              <>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  <Card className="bg-slate-900/50 border-slate-800">
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-2 text-slate-400 mb-2">
                        <ArrowDownRight className="w-4 h-4 text-green-400" />
                        <span className="text-sm">Total Deposits</span>
                      </div>
                      <p className="text-3xl font-bold text-white">{stats.totalDeposits}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-slate-900/50 border-slate-800">
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-2 text-slate-400 mb-2">
                        <ArrowUpRight className="w-4 h-4 text-red-400" />
                        <span className="text-sm">Total Withdrawals</span>
                      </div>
                      <p className="text-3xl font-bold text-white">{stats.totalWithdrawals}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-slate-900/50 border-slate-800">
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-2 text-slate-400 mb-2">
                        <Clock className="w-4 h-4 text-yellow-400" />
                        <span className="text-sm">Pending Deposits</span>
                      </div>
                      <p className="text-3xl font-bold text-yellow-400">{stats.pendingDeposits}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-slate-900/50 border-slate-800">
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-2 text-slate-400 mb-2">
                        <Clock className="w-4 h-4 text-orange-400" />
                        <span className="text-sm">Pending Withdrawals</span>
                      </div>
                      <p className="text-3xl font-bold text-orange-400">{stats.pendingWithdrawals}</p>
                    </CardContent>
                  </Card>
                </div>

                <div className="grid md:grid-cols-3 gap-4">
                  <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/20">
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-2 text-green-400 mb-2">
                        <TrendingUp className="w-4 h-4" />
                        <span className="text-sm">Total Deposit INR</span>
                      </div>
                      <p className="text-2xl font-bold text-green-400">{formatCurrency(stats.totalDepositInr)}</p>
                      <p className="text-sm text-slate-400 mt-1">{stats.totalDepositUsdt} USDT</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-red-500/10 to-orange-500/10 border-red-500/20">
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-2 text-red-400 mb-2">
                        <ArrowUpRight className="w-4 h-4" />
                        <span className="text-sm">Total Withdrawal INR</span>
                      </div>
                      <p className="text-2xl font-bold text-red-400">{formatCurrency(stats.totalWithdrawalInr)}</p>
                    </CardContent>
                  </Card>
                  <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-500/20">
                    <CardContent className="pt-6">
                      <div className="flex items-center gap-2 text-cyan-400 mb-2">
                        <Wallet className="w-4 h-4" />
                        <span className="text-sm">Platform Balance</span>
                      </div>
                      <p className="text-2xl font-bold text-cyan-400">{formatCurrency(stats.totalPlatformBalanceInr)}</p>
                      <p className="text-sm text-slate-400 mt-1">{stats.totalUsers} Users</p>
                    </CardContent>
                  </Card>
                </div>
              </>
            )}
          </div>
        )}

        {/* Transactions Tab */}
        {activeTab === 'transactions' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-2">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className="w-[140px] bg-slate-800 border-slate-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="deposit">Deposits</SelectItem>
                  <SelectItem value="withdrawal">Withdrawals</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px] bg-slate-800 border-slate-700 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-slate-800 border-slate-700">
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={fetchTransactions} variant="outline" className="border-slate-700">
                <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
              </Button>
            </div>

            <Card className="bg-slate-900/50 border-slate-800">
              <CardContent className="pt-6">
                {loading ? (
                  <div className="text-center py-8">
                    <Loader2 className="w-8 h-8 text-slate-400 animate-spin mx-auto" />
                  </div>
                ) : transactions.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">No transactions found</div>
                ) : (
                  <div className="space-y-3">
                    {transactions.map((tx) => (
                      <div
                        key={tx._id}
                        onClick={() => setSelectedTx(tx)}
                        className="p-4 bg-slate-800/50 rounded-xl border border-slate-700 hover:border-red-500/50 cursor-pointer transition-colors"
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-white font-semibold">{tx.transactionId}</p>
                            <p className="text-sm text-slate-400">{tx.userId?.email || 'Unknown'}</p>
                            <p className="text-xs text-slate-500 mt-1">
                              {new Date(tx.createdAt).toLocaleString('en-IN')}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className={`text-xl font-bold ${tx.type === 'deposit' ? 'text-green-400' : 'text-red-400'}`}>
                              {tx.type === 'deposit' ? '+' : '-'}{formatCurrency(tx.inrAmount || tx.amount)}
                            </p>
                            {tx.usdtAmount && (
                              <p className="text-sm text-slate-400">{tx.usdtAmount} USDT</p>
                            )}
                            <div className="mt-1">{getStatusBadge(tx.status)}</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Users Tab */}
        {activeTab === 'users' && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Users</h2>
              <Button onClick={fetchUsers} variant="outline" className="border-slate-700">
                <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
                Refresh
              </Button>
            </div>

            <Card className="bg-slate-900/50 border-slate-800">
              <CardContent className="pt-6">
                {loading ? (
                  <div className="text-center py-8">
                    <Loader2 className="w-8 h-8 text-slate-400 animate-spin mx-auto" />
                  </div>
                ) : users.length === 0 ? (
                  <div className="text-center py-12 text-slate-400">No users found</div>
                ) : (
                  <div className="space-y-3">
                    {users.map((user) => (
                      <div
                        key={user._id}
                        className="p-4 bg-slate-800/50 rounded-xl border border-slate-700"
                      >
                        <div className="flex justify-between items-center">
                          <div>
                            <p className="text-white font-semibold">{user.email}</p>
                            <p className="text-xs text-slate-500">
                              Joined: {new Date(user.createdAt).toLocaleDateString('en-IN')}
                            </p>
                          </div>
                          <div className="text-right">
                            <p className="text-cyan-400 font-bold">
                              {formatCurrency(user.wallet?.inrTotalBalance || 0)}
                            </p>
                            <Badge className="bg-slate-700 text-slate-300">{user.role}</Badge>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        )}

        {/* Settings Tab */}
        {activeTab === 'settings' && (
          <div className="grid lg:grid-cols-2 gap-6">
            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <CardTitle className="text-white">Platform Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-slate-300">USDT Buy Rate (₹)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={usdtBuyRate}
                    onChange={(e) => setUsdtBuyRate(e.target.value)}
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-slate-300">Min Withdrawal</Label>
                    <Input
                      type="number"
                      value={minWithdrawal}
                      onChange={(e) => setMinWithdrawal(e.target.value)}
                      className="bg-slate-800 border-slate-700 text-white"
                    />
                  </div>
                  <div>
                    <Label className="text-slate-300">Max Withdrawal</Label>
                    <Input
                      type="number"
                      value={maxWithdrawal}
                      onChange={(e) => setMaxWithdrawal(e.target.value)}
                      className="bg-slate-800 border-slate-700 text-white"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <CardTitle className="text-white">Wallet Addresses</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label className="text-slate-300">TRC20 Wallet</Label>
                  <Input
                    value={trc20Wallet}
                    onChange={(e) => setTrc20Wallet(e.target.value)}
                    placeholder="Enter TRC20 wallet address"
                    className="bg-slate-800 border-slate-700 text-white font-mono text-sm"
                  />
                </div>
                <div>
                  <Label className="text-slate-300">BEP20 Wallet</Label>
                  <Input
                    value={bep20Wallet}
                    onChange={(e) => setBep20Wallet(e.target.value)}
                    placeholder="Enter BEP20 wallet address"
                    className="bg-slate-800 border-slate-700 text-white font-mono text-sm"
                  />
                </div>
              </CardContent>
            </Card>

            {/* Deposit Fee Settings */}
            <Card className="bg-slate-900/50 border-slate-800">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <IndianRupee className="w-5 h-5 text-yellow-400" />
                  Deposit Fee Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-slate-300">Enable Deposit Fee</Label>
                    <p className="text-xs text-slate-500">Fee for small deposits</p>
                  </div>
                  <Switch
                    checked={depositFeeEnabled}
                    onCheckedChange={setDepositFeeEnabled}
                  />
                </div>
                {depositFeeEnabled && (
                  <>
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <Label className="text-slate-300">Threshold (USDT)</Label>
                        <Input
                          type="number"
                          value={depositFeeThreshold}
                          onChange={(e) => setDepositFeeThreshold(e.target.value)}
                          className="bg-slate-800 border-slate-700 text-white"
                        />
                        <p className="text-xs text-slate-500 mt-1">Fee applies below this</p>
                      </div>
                      <div>
                        <Label className="text-slate-300">Fee Amount (USDT)</Label>
                        <Input
                          type="number"
                          step="0.1"
                          value={depositFeeAmount}
                          onChange={(e) => setDepositFeeAmount(e.target.value)}
                          className="bg-slate-800 border-slate-700 text-white"
                        />
                      </div>
                    </div>
                    <div>
                      <Label className="text-slate-300">Min Deposit (USDT)</Label>
                      <Input
                        type="number"
                        value={depositMinAmount}
                        onChange={(e) => setDepositMinAmount(e.target.value)}
                        className="bg-slate-800 border-slate-700 text-white"
                      />
                      <p className="text-xs text-slate-500 mt-1">Must be greater than fee</p>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Referral Settings */}
            <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/30">
              <CardHeader>
                <CardTitle className="text-white flex items-center gap-2">
                  <Gift className="w-5 h-5 text-purple-400" />
                  Referral System Settings
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <Label className="text-slate-300">Enable Referral System</Label>
                    <p className="text-xs text-slate-500">Allow users to earn via referrals</p>
                  </div>
                  <Switch
                    checked={referralEnabled}
                    onCheckedChange={setReferralEnabled}
                  />
                </div>
                {referralEnabled && (
                  <>
                    <div>
                      <Label className="text-slate-300">Commission Type</Label>
                      <Select value={referralCommissionType} onValueChange={setReferralCommissionType}>
                        <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent className="bg-slate-800 border-slate-700">
                          <SelectItem value="percentage">
                            <div className="flex items-center gap-2">
                              <Percent className="w-4 h-4" />
                              Percentage of Deposit
                            </div>
                          </SelectItem>
                          <SelectItem value="fixed">
                            <div className="flex items-center gap-2">
                              <IndianRupee className="w-4 h-4" />
                              Fixed INR Amount
                            </div>
                          </SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label className="text-slate-300">
                        Commission Value ({referralCommissionType === 'percentage' ? '%' : '₹'})
                      </Label>
                      <Input
                        type="number"
                        step={referralCommissionType === 'percentage' ? '0.5' : '1'}
                        value={referralCommissionValue}
                        onChange={(e) => setReferralCommissionValue(e.target.value)}
                        className="bg-slate-800 border-slate-700 text-white"
                      />
                      <p className="text-xs text-slate-500 mt-1">
                        {referralCommissionType === 'percentage' 
                          ? 'Percentage of credited INR amount' 
                          : 'Fixed INR per approved deposit'}
                      </p>
                    </div>
                    <div>
                      <Label className="text-slate-300">Min Referral Withdrawal (₹)</Label>
                      <Input
                        type="number"
                        value={referralMinWithdrawal}
                        onChange={(e) => setReferralMinWithdrawal(e.target.value)}
                        className="bg-slate-800 border-slate-700 text-white"
                      />
                    </div>
                  </>
                )}
              </CardContent>
            </Card>

            {/* Save Button - Full Width */}
            <div className="lg:col-span-2">
              <Button onClick={handleUpdateSettings} className="w-full bg-gradient-to-r from-red-500 to-orange-500 h-12 text-lg">
                Save All Settings
              </Button>
            </div>
          </div>
        )}
      </main>

      {/* Transaction Detail Dialog */}
      <Dialog open={!!selectedTx} onOpenChange={() => setSelectedTx(null)}>
        <DialogContent className="bg-slate-900 border-slate-800 max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-white">Transaction Details</DialogTitle>
          </DialogHeader>
          
          {selectedTx && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-400">Transaction ID</p>
                  <p className="text-white font-mono text-sm">{selectedTx.transactionId}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-400">Type</p>
                  <p className="text-white capitalize">{selectedTx.type}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-400">User</p>
                  <p className="text-white text-sm">{selectedTx.userId?.email}</p>
                </div>
                <div>
                  <p className="text-sm text-slate-400">Status</p>
                  {getStatusBadge(selectedTx.status)}
                </div>
                {selectedTx.usdtAmount && (
                  <>
                    <div>
                      <p className="text-sm text-slate-400">USDT Amount</p>
                      <p className="text-white font-bold">{selectedTx.usdtAmount} USDT</p>
                    </div>
                    <div>
                      <p className="text-sm text-slate-400">Rate</p>
                      <p className="text-white">₹{selectedTx.conversionRate}</p>
                    </div>
                  </>
                )}
                <div className="col-span-2">
                  <p className="text-sm text-slate-400">INR Amount</p>
                  <p className={`text-2xl font-bold ${selectedTx.type === 'deposit' ? 'text-green-400' : 'text-red-400'}`}>
                    {formatCurrency(selectedTx.inrAmount || selectedTx.amount)}
                  </p>
                </div>
                {selectedTx.transactionHash && (
                  <div className="col-span-2">
                    <p className="text-sm text-slate-400">Transaction Hash</p>
                    <p className="text-white font-mono text-xs break-all bg-slate-800 p-2 rounded">
                      {selectedTx.transactionHash}
                    </p>
                  </div>
                )}
                {selectedTx.network && (
                  <div>
                    <p className="text-sm text-slate-400">Network</p>
                    <Badge className="bg-slate-700">{selectedTx.network}</Badge>
                  </div>
                )}
              </div>

              {selectedTx.status === 'pending' && (
                <div className="space-y-3 pt-4 border-t border-slate-700">
                  <div>
                    <Label className="text-slate-300">Admin Note (Optional)</Label>
                    <Textarea
                      value={approvalNote}
                      onChange={(e) => setApprovalNote(e.target.value)}
                      placeholder="Add a note for the user..."
                      className="bg-slate-800 border-slate-700 text-white"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={handleApprove} className="flex-1 bg-green-600 hover:bg-green-700">
                      <CheckCircle className="w-4 h-4 mr-2" />
                      Approve
                    </Button>
                    <Button onClick={() => {}} variant="destructive" className="flex-1" disabled={!rejectionReason}>
                      <XCircle className="w-4 h-4 mr-2" />
                      Reject
                    </Button>
                  </div>
                  <div>
                    <Label className="text-slate-300">Rejection Reason (Required to reject)</Label>
                    <Textarea
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Provide reason for rejection..."
                      className="bg-slate-800 border-slate-700 text-white"
                    />
                    {rejectionReason && (
                      <Button onClick={handleReject} variant="destructive" className="w-full mt-2">
                        Confirm Rejection
                      </Button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Main Page with Suspense
export default function AdminDashboardPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center">
        <Loader2 className="w-8 h-8 text-red-500 animate-spin" />
      </div>
    }>
      <AdminDashboardContent />
    </Suspense>
  );
}
