'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Clock, CheckCircle, XCircle, RefreshCw, Gift, Users, Percent, IndianRupee } from 'lucide-react';
import { toast } from 'sonner';
import { Switch } from '@/components/ui/switch';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [settings, setSettings] = useState(null);
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedTx, setSelectedTx] = useState(null);
  const [loading, setLoading] = useState(false);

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

  useEffect(() => {
    if (activeTab === 'dashboard') {
      fetchStats();
    } else if (activeTab === 'transactions') {
      fetchTransactions();
    } else if (activeTab === 'settings') {
      fetchSettings();
    }
  }, [activeTab, typeFilter, statusFilter]);

  const fetchStats = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/admin/stats', {
        headers: { 'Authorization': `Bearer ${token}` }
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
      const token = localStorage.getItem('token');
      let url = '/api/admin/transactions?';
      if (typeFilter !== 'all') url += `type=${typeFilter}&`;
      if (statusFilter !== 'all') url += `status=${statusFilter}`;

      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setTransactions(data.transactions);
      }
    } catch (error) {
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
    }
  };

  const fetchSettings = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/admin/settings/full', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        const s = data.settings;
        setSettings(s);
        setUsdtBuyRate(s.usdtBuyRate);
        setMinWithdrawal(s.minWithdrawal);
        setMaxWithdrawal(s.maxWithdrawal);
        setTrc20Wallet(s.walletAddresses?.TRC20 || '');
        setBep20Wallet(s.walletAddresses?.BEP20 || '');
        // Referral settings
        setReferralEnabled(s.referral?.enabled ?? true);
        setReferralCommissionType(s.referral?.commissionType || 'percentage');
        setReferralCommissionValue(s.referral?.commissionValue?.toString() || '5');
        setReferralMinWithdrawal(s.referral?.minWithdrawal?.toString() || '100');
        // Deposit fee settings
        setDepositFeeEnabled(s.depositFee?.enabled ?? true);
        setDepositFeeThreshold(s.depositFee?.threshold?.toString() || '500');
        setDepositFeeAmount(s.depositFee?.feeAmount?.toString() || '1.5');
        setDepositMinAmount(s.depositFee?.minDeposit?.toString() || '2');
      }
    } catch (error) {
      toast.error('Failed to load settings');
    }
  };

  const handleUpdateSettings = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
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
      } else {
        toast.error('Failed to update settings');
      }
    } catch (error) {
      toast.error('Something went wrong');
    }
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

  return (
    <div className="space-y-6">
      <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>

      {/* Tab Navigation */}
      <div className="flex gap-2 border-b border-slate-800">
        <button
          onClick={() => setActiveTab('dashboard')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'dashboard'
              ? 'text-cyan-400 border-b-2 border-cyan-400'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Dashboard
        </button>
        <button
          onClick={() => setActiveTab('transactions')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'transactions'
              ? 'text-cyan-400 border-b-2 border-cyan-400'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Transactions
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`px-4 py-2 font-medium transition-colors ${
            activeTab === 'settings'
              ? 'text-cyan-400 border-b-2 border-cyan-400'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          Settings
        </button>
      </div>

      {/* Dashboard Tab */}
      {activeTab === 'dashboard' && stats && (
        <div className="grid md:grid-cols-4 gap-4">
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="pt-6">
              <p className="text-sm text-slate-400">Total Deposits</p>
              <p className="text-3xl font-bold text-white mt-2">{stats.totalDeposits}</p>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="pt-6">
              <p className="text-sm text-slate-400">Total Withdrawals</p>
              <p className="text-3xl font-bold text-white mt-2">{stats.totalWithdrawals}</p>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="pt-6">
              <p className="text-sm text-slate-400">Pending Deposits</p>
              <p className="text-3xl font-bold text-yellow-400 mt-2">{stats.pendingDeposits}</p>
            </CardContent>
          </Card>
          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="pt-6">
              <p className="text-sm text-slate-400">Pending Withdrawals</p>
              <p className="text-3xl font-bold text-orange-400 mt-2">{stats.pendingWithdrawals}</p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Transactions Tab */}
      {activeTab === 'transactions' && (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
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
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>

          <Card className="bg-slate-900/50 border-slate-800">
            <CardContent className="pt-6">
              {loading ? (
                <div className="text-center py-8 text-white">Loading...</div>
              ) : transactions.length === 0 ? (
                <div className="text-center py-12 text-slate-400">No transactions</div>
              ) : (
                <div className="space-y-3">
                  {transactions.map((tx) => (
                    <div
                      key={tx._id}
                      onClick={() => setSelectedTx(tx)}
                      className="p-4 bg-slate-800/50 rounded-lg border border-slate-700 hover:border-cyan-500/50 cursor-pointer"
                    >
                      <div className="flex justify-between">
                        <div>
                          <p className="text-white font-semibold">{tx.transactionId}</p>
                          <p className="text-sm text-slate-400">{tx.userId?.email}</p>
                          <p className="text-xs text-slate-500">
                            {new Date(tx.createdAt).toLocaleString('en-IN')}
                          </p>
                        </div>
                        <div className="text-right">
                          {tx.type === 'deposit' ? (
                            <div>
                              <p className="text-xl font-bold text-green-400">
                                {tx.originalUsdtAmount || tx.usdtAmount} USDT
                              </p>
                              {tx.transactionFeeUsdt > 0 && (
                                <p className="text-xs text-yellow-400">
                                  Fee: {tx.transactionFeeUsdt} USDT
                                </p>
                              )}
                              <p className="text-sm text-cyan-400">
                                ₹{tx.inrAmount?.toFixed(2)}
                              </p>
                            </div>
                          ) : (
                            <p className="text-xl font-bold text-red-400">
                              ₹{tx.inrAmount?.toFixed(2)}
                            </p>
                          )}
                          {getStatusBadge(tx.status)}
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
                  className="bg-slate-800 border-slate-700 text-white font-mono text-sm"
                />
              </div>
              <div>
                <Label className="text-slate-300">BEP20 Wallet</Label>
                <Input
                  value={bep20Wallet}
                  onChange={(e) => setBep20Wallet(e.target.value)}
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
            <Button onClick={handleUpdateSettings} className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 h-12 text-lg">
              Save All Settings
            </Button>
          </div>
        </div>
      )}

      {/* Transaction Detail Dialog */}
      {selectedTx && (
        <TransactionDetailDialog
          transaction={selectedTx}
          onClose={() => setSelectedTx(null)}
          onUpdate={() => {
            setSelectedTx(null);
            fetchTransactions();
            fetchStats();
          }}
        />
      )}
    </div>
  );
}

function TransactionDetailDialog({ transaction, onClose, onUpdate }) {
  const [adminNote, setAdminNote] = useState('');
  const [rejectionReason, setRejectionReason] = useState('');
  const [loading, setLoading] = useState(false);

  const handleApprove = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const endpoint = transaction.type === 'deposit' 
        ? '/api/admin/deposit/approve'
        : '/api/admin/withdrawal/approve';

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ transactionId: transaction._id, adminNote })
      });

      if (response.ok) {
        toast.success('Approved successfully');
        onUpdate();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to approve');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!rejectionReason.trim()) {
      toast.error('Please provide rejection reason');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const endpoint = transaction.type === 'deposit'
        ? '/api/admin/deposit/reject'
        : '/api/admin/withdrawal/reject';

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ transactionId: transaction._id, rejectionReason })
      });

      if (response.ok) {
        toast.success('Rejected');
        onUpdate();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to reject');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-800 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl">{transaction.transactionId}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-slate-400">User</p>
              <p className="text-white">{transaction.userId?.email}</p>
            </div>
            <div>
              <p className="text-slate-400">Type</p>
              <p className="text-white capitalize">{transaction.type}</p>
            </div>
            <div>
              <p className="text-slate-400">Status</p>
              <p className="text-white capitalize">{transaction.status}</p>
            </div>
            <div>
              <p className="text-slate-400">Date</p>
              <p className="text-white">{new Date(transaction.createdAt).toLocaleString('en-IN')}</p>
            </div>
          </div>

          {/* Deposit specific details */}
          {transaction.type === 'deposit' && (
            <div className="bg-slate-800/50 rounded-lg p-4 space-y-2">
              <h4 className="text-sm font-semibold text-cyan-400">Deposit Details</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-slate-400">Original Amount</p>
                  <p className="text-white font-bold">{transaction.originalUsdtAmount || transaction.usdtAmount} USDT</p>
                </div>
                <div>
                  <p className="text-slate-400">Transaction Fee</p>
                  <p className="text-yellow-400 font-bold">{transaction.transactionFeeUsdt || 0} USDT</p>
                </div>
                <div>
                  <p className="text-slate-400">Net Amount</p>
                  <p className="text-green-400 font-bold">{transaction.netUsdtAmount || transaction.usdtAmount} USDT</p>
                </div>
                <div>
                  <p className="text-slate-400">Conversion Rate</p>
                  <p className="text-white">₹{transaction.conversionRate}</p>
                </div>
                <div>
                  <p className="text-slate-400">Network</p>
                  <p className="text-white">{transaction.network}</p>
                </div>
                <div>
                  <p className="text-slate-400">INR Credit</p>
                  <p className="text-cyan-400 font-bold text-lg">₹{transaction.inrAmount?.toFixed(2)}</p>
                </div>
              </div>
            </div>
          )}

          {/* Withdrawal specific details */}
          {transaction.type === 'withdrawal' && (
            <div className="bg-slate-800/50 rounded-lg p-4">
              <h4 className="text-sm font-semibold text-orange-400 mb-2">Withdrawal Details</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                <div>
                  <p className="text-slate-400">Amount</p>
                  <p className="text-orange-400 font-bold text-lg">₹{transaction.inrAmount?.toFixed(2)}</p>
                </div>
                {transaction.payoutMethodId && (
                  <div>
                    <p className="text-slate-400">Payout Method</p>
                    <p className="text-white capitalize">{transaction.payoutMethodId.type}</p>
                  </div>
                )}
              </div>
              {transaction.payoutMethodId?.type === 'bank' && transaction.payoutMethodId.bankDetails && (
                <div className="mt-3 p-3 bg-slate-700/50 rounded text-sm">
                  <p className="text-slate-400">Bank: {transaction.payoutMethodId.bankDetails.bankName}</p>
                  <p className="text-slate-400">A/C: {transaction.payoutMethodId.bankDetails.accountNumber}</p>
                  <p className="text-slate-400">IFSC: {transaction.payoutMethodId.bankDetails.ifscCode}</p>
                  <p className="text-slate-400">Name: {transaction.payoutMethodId.bankDetails.accountName}</p>
                </div>
              )}
              {transaction.payoutMethodId?.type === 'upi' && transaction.payoutMethodId.upiDetails && (
                <div className="mt-3 p-3 bg-slate-700/50 rounded text-sm">
                  <p className="text-slate-400">UPI ID: {transaction.payoutMethodId.upiDetails.upiId}</p>
                </div>
              )}
            </div>
          )}

          {transaction.transactionHash && (
            <div>
              <p className="text-slate-400 text-sm">Transaction Hash</p>
              <p className="text-white font-mono text-xs break-all bg-slate-800 p-2 rounded">{transaction.transactionHash}</p>
            </div>
          )}

          {transaction.screenshot && (
            <div>
              <p className="text-slate-400 text-sm mb-2">Screenshot</p>
              <img 
                src={transaction.screenshot} 
                alt="Transaction proof" 
                className="max-w-full rounded-lg border border-slate-700"
              />
            </div>
          )}

          {transaction.status === 'pending' && (
            <div className="space-y-4 pt-4 border-t border-slate-700">
              <div>
                <Label className="text-slate-300">Admin Note (Optional)</Label>
                <Textarea
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  className="bg-slate-800 border-slate-700 text-white"
                  rows={2}
                  placeholder="Add any notes..."
                />
              </div>
              <Button
                onClick={handleApprove}
                disabled={loading}
                className="w-full bg-green-500 hover:bg-green-600"
              >
                {loading ? 'Processing...' : 'Approve'}
              </Button>
              <div>
                <Label className="text-slate-300">Rejection Reason (Required for rejection)</Label>
                <Textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  className="bg-slate-800 border-slate-700 text-white"
                  rows={2}
                  placeholder="Why are you rejecting this?"
                />
              </div>
              <Button
                onClick={handleReject}
                disabled={loading || !rejectionReason.trim()}
                className="w-full bg-red-500 hover:bg-red-600"
              >
                {loading ? 'Processing...' : 'Reject'}
              </Button>
            </div>
          )}

          {transaction.rejectionReason && (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-3">
              <p className="text-red-400 text-sm font-semibold">Rejection Reason:</p>
              <p className="text-white">{transaction.rejectionReason}</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button onClick={onClose} variant="outline" className="border-slate-700">
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
