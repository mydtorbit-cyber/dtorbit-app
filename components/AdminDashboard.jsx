'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Clock, CheckCircle, XCircle, TrendingUp, TrendingDown, Users, Wallet, RefreshCw } from 'lucide-react';
import { toast } from 'sonner';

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
      const response = await fetch('/api/settings');
      if (response.ok) {
        const data = await response.json();
        setSettings(data.settings);
        setUsdtBuyRate(data.settings.usdtBuyRate);
        setMinWithdrawal(data.settings.minWithdrawal);
        setMaxWithdrawal(data.settings.maxWithdrawal);
        setTrc20Wallet(data.settings.walletAddresses.TRC20);
        setBep20Wallet(data.settings.walletAddresses.BEP20);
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
        <Icon className=\"w-3 h-3 mr-1\" />
        {status.toUpperCase()}
      </Badge>
    );
  };

  return (
    <div className=\"space-y-6\">
      {/* Tab Navigation */}
      <div className=\"flex gap-2 border-b border-slate-800\">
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
        <div className=\"space-y-6\">
          <div className=\"grid md:grid-cols-2 lg:grid-cols-4 gap-4\">
            <Card className=\"bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20\">
              <CardContent className=\"pt-6\">
                <div className=\"flex items-center justify-between\">
                  <div>
                    <p className=\"text-sm text-slate-400\">Total Deposits</p>
                    <p className=\"text-3xl font-bold text-white mt-1\">{stats.totalDeposits}</p>
                  </div>
                  <TrendingDown className=\"w-8 h-8 text-blue-400\" />
                </div>
              </CardContent>
            </Card>

            <Card className=\"bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20\">
              <CardContent className=\"pt-6\">
                <div className=\"flex items-center justify-between\">
                  <div>
                    <p className=\"text-sm text-slate-400\">Total Withdrawals</p>
                    <p className=\"text-3xl font-bold text-white mt-1\">{stats.totalWithdrawals}</p>
                  </div>
                  <TrendingUp className=\"w-8 h-8 text-green-400\" />
                </div>
              </CardContent>
            </Card>

            <Card className=\"bg-gradient-to-br from-yellow-500/10 to-yellow-600/10 border-yellow-500/20\">
              <CardContent className=\"pt-6\">
                <div className=\"flex items-center justify-between\">
                  <div>
                    <p className=\"text-sm text-slate-400\">Pending Deposits</p>
                    <p className=\"text-3xl font-bold text-white mt-1\">{stats.pendingDeposits}</p>
                  </div>
                  <Clock className=\"w-8 h-8 text-yellow-400\" />
                </div>
              </CardContent>
            </Card>

            <Card className=\"bg-gradient-to-br from-orange-500/10 to-orange-600/10 border-orange-500/20\">
              <CardContent className=\"pt-6\">
                <div className=\"flex items-center justify-between\">
                  <div>
                    <p className=\"text-sm text-slate-400\">Pending Withdrawals</p>
                    <p className=\"text-3xl font-bold text-white mt-1\">{stats.pendingWithdrawals}</p>
                  </div>
                  <Clock className=\"w-8 h-8 text-orange-400\" />
                </div>
              </CardContent>
            </Card>
          </div>

          <div className=\"grid md:grid-cols-3 gap-4\">
            <Card className=\"bg-slate-900/50 border-slate-800\">
              <CardContent className=\"pt-6\">
                <p className=\"text-sm text-slate-400\">Total Deposit Amount</p>
                <p className=\"text-2xl font-bold text-white mt-2\">{stats.totalDepositAmount} USDT</p>
              </CardContent>
            </Card>

            <Card className=\"bg-slate-900/50 border-slate-800\">
              <CardContent className=\"pt-6\">
                <p className=\"text-sm text-slate-400\">Total Withdrawal Amount</p>
                <p className=\"text-2xl font-bold text-white mt-2\">{stats.totalWithdrawalAmount} USDT</p>
              </CardContent>
            </Card>

            <Card className=\"bg-slate-900/50 border-slate-800\">
              <CardContent className=\"pt-6\">
                <p className=\"text-sm text-slate-400\">Platform Balance</p>
                <p className=\"text-2xl font-bold text-white mt-2\">{stats.totalPlatformBalance} USDT</p>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Transactions Tab */}
      {activeTab === 'transactions' && (
        <div className=\"space-y-4\">
          <div className=\"flex items-center justify-between flex-wrap gap-4\">
            <div className=\"flex items-center gap-2\">
              <Select value={typeFilter} onValueChange={setTypeFilter}>
                <SelectTrigger className=\"w-[140px] bg-slate-800 border-slate-700 text-white\">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className=\"bg-slate-800 border-slate-700\">
                  <SelectItem value=\"all\">All Types</SelectItem>
                  <SelectItem value=\"deposit\">Deposits</SelectItem>
                  <SelectItem value=\"withdrawal\">Withdrawals</SelectItem>
                </SelectContent>
              </Select>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className=\"w-[140px] bg-slate-800 border-slate-700 text-white\">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className=\"bg-slate-800 border-slate-700\">
                  <SelectItem value=\"all\">All Status</SelectItem>
                  <SelectItem value=\"pending\">Pending</SelectItem>
                  <SelectItem value=\"completed\">Completed</SelectItem>
                  <SelectItem value=\"rejected\">Rejected</SelectItem>
                </SelectContent>
              </Select>
              <Button onClick={fetchTransactions} variant=\"outline\" className=\"border-slate-700\">
                <RefreshCw className=\"w-4 h-4\" />
              </Button>
            </div>
          </div>

          <Card className=\"bg-slate-900/50 border-slate-800\">
            <CardContent className=\"pt-6\">
              {loading ? (
                <div className=\"text-center py-8 text-white\">Loading transactions...</div>
              ) : transactions.length === 0 ? (
                <div className=\"text-center py-12 text-slate-400\">No transactions found</div>
              ) : (
                <div className=\"space-y-3\">
                  {transactions.map((tx) => (
                    <div
                      key={tx._id}
                      onClick={() => setSelectedTx(tx)}
                      className=\"p-4 bg-slate-800/50 rounded-lg border border-slate-700 hover:border-cyan-500/50 cursor-pointer transition-colors\"
                    >
                      <div className=\"flex items-center justify-between\">
                        <div>
                          <p className=\"text-white font-semibold\">{tx.transactionId}</p>
                          <p className=\"text-sm text-slate-400\">{tx.userId?.email}</p>
                          <p className=\"text-xs text-slate-500\">{new Date(tx.createdAt).toLocaleString()}</p>
                        </div>
                        <div className=\"text-right\">
                          <p className={`text-xl font-bold ${tx.type === 'deposit' ? 'text-green-400' : 'text-red-400'}`}>
                            {tx.amount} USDT
                          </p>
                          {getStatusBadge(tx.status)}
                          <p className=\"text-xs text-slate-500 mt-1\">{tx.type.toUpperCase()}</p>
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
        <div className=\"grid lg:grid-cols-2 gap-6\">
          <Card className=\"bg-slate-900/50 border-slate-800\">
            <CardHeader>
              <CardTitle className=\"text-white\">Platform Settings</CardTitle>
            </CardHeader>
            <CardContent className=\"space-y-4\">
              <div>
                <Label className=\"text-slate-300\">USDT Buy Rate (₹)</Label>
                <Input
                  type=\"number\"
                  step=\"0.01\"
                  value={usdtBuyRate}
                  onChange={(e) => setUsdtBuyRate(e.target.value)}
                  className=\"bg-slate-800 border-slate-700 text-white\"
                />
              </div>
              <div className=\"grid grid-cols-2 gap-3\">
                <div>
                  <Label className=\"text-slate-300\">Min Withdrawal</Label>
                  <Input
                    type=\"number\"
                    value={minWithdrawal}
                    onChange={(e) => setMinWithdrawal(e.target.value)}
                    className=\"bg-slate-800 border-slate-700 text-white\"
                  />
                </div>
                <div>
                  <Label className=\"text-slate-300\">Max Withdrawal</Label>
                  <Input
                    type=\"number\"
                    value={maxWithdrawal}
                    onChange={(e) => setMaxWithdrawal(e.target.value)}
                    className=\"bg-slate-800 border-slate-700 text-white\"
                  />
                </div>
              </div>
              <Button onClick={handleUpdateSettings} className=\"w-full bg-gradient-to-r from-cyan-500 to-blue-500\">
                Update Settings
              </Button>
            </CardContent>
          </Card>

          <Card className=\"bg-slate-900/50 border-slate-800\">
            <CardHeader>
              <CardTitle className=\"text-white\">Wallet Addresses</CardTitle>
            </CardHeader>
            <CardContent className=\"space-y-4\">
              <div>
                <Label className=\"text-slate-300\">TRC20 Wallet</Label>
                <Input
                  value={trc20Wallet}
                  onChange={(e) => setTrc20Wallet(e.target.value)}
                  className=\"bg-slate-800 border-slate-700 text-white font-mono text-sm\"
                />
              </div>
              <div>
                <Label className=\"text-slate-300\">BEP20 Wallet</Label>
                <Input
                  value={bep20Wallet}
                  onChange={(e) => setBep20Wallet(e.target.value)}
                  className=\"bg-slate-800 border-slate-700 text-white font-mono text-sm\"
                />
              </div>
              <Button onClick={handleUpdateSettings} className=\"w-full bg-gradient-to-r from-cyan-500 to-blue-500\">
                Update Wallets
              </Button>
            </CardContent>
          </Card>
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
        ? `/api/admin/deposit/${transaction.transactionId}/approve`
        : `/api/admin/withdrawal/${transaction.transactionId}/approve`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ adminNote })
      });

      if (response.ok) {
        toast.success(`${transaction.type === 'deposit' ? 'Deposit' : 'Withdrawal'} approved successfully`);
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
        ? `/api/admin/deposit/${transaction.transactionId}/reject`
        : `/api/admin/withdrawal/${transaction.transactionId}/reject`;

      const response = await fetch(endpoint, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ rejectionReason })
      });

      if (response.ok) {
        toast.success(`${transaction.type === 'deposit' ? 'Deposit' : 'Withdrawal'} rejected`);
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
      <DialogContent className=\"bg-slate-900 border-slate-800 text-white max-w-2xl max-h-[90vh] overflow-y-auto\">
        <DialogHeader>
          <DialogTitle>{transaction.transactionId}</DialogTitle>
          <DialogDescription className=\"text-slate-400\">
            {transaction.type.toUpperCase()} Transaction Details
          </DialogDescription>
        </DialogHeader>

        <div className=\"space-y-4\">
          <div className=\"grid grid-cols-2 gap-4 text-sm\">
            <div>
              <p className=\"text-slate-400\">User</p>
              <p className=\"text-white font-semibold\">{transaction.userId?.email}</p>
            </div>
            <div>
              <p className=\"text-slate-400\">Amount</p>
              <p className=\"text-white font-semibold\">{transaction.amount} USDT</p>
            </div>
            <div>
              <p className=\"text-slate-400\">Type</p>
              <p className=\"text-white font-semibold capitalize\">{transaction.type}</p>
            </div>
            <div>
              <p className=\"text-slate-400\">Status</p>
              <p className=\"text-white font-semibold capitalize\">{transaction.status}</p>
            </div>
            <div>
              <p className=\"text-slate-400\">Created</p>
              <p className=\"text-white\">{new Date(transaction.createdAt).toLocaleString()}</p>
            </div>
            {transaction.type === 'deposit' && transaction.network && (
              <div>
                <p className=\"text-slate-400\">Network</p>
                <p className=\"text-white\">{transaction.network}</p>
              </div>
            )}
          </div>

          {transaction.type === 'deposit' && transaction.transactionHash && (
            <div>
              <p className=\"text-slate-400 text-sm\">Transaction Hash</p>
              <p className=\"text-white font-mono text-sm break-all\">{transaction.transactionHash}</p>
            </div>
          )}

          {transaction.type === 'withdrawal' && transaction.payoutMethodId && (
            <div className=\"p-3 bg-slate-800/50 rounded border border-slate-700\">
              <p className=\"text-slate-400 text-sm mb-2\">Payout Method</p>
              {transaction.payoutMethodId.type === 'bank' ? (
                <div className=\"space-y-1 text-sm text-white\">
                  <p><strong>Bank:</strong> {transaction.payoutMethodId.bankDetails.bankName}</p>
                  <p><strong>Account:</strong> {transaction.payoutMethodId.bankDetails.accountNumber}</p>
                  <p><strong>Name:</strong> {transaction.payoutMethodId.bankDetails.accountName}</p>
                  <p><strong>IFSC:</strong> {transaction.payoutMethodId.bankDetails.ifscCode}</p>
                </div>
              ) : (
                <div className=\"space-y-1 text-sm text-white\">
                  <p><strong>UPI ID:</strong> {transaction.payoutMethodId.upiDetails.upiId}</p>
                  <p><strong>Name:</strong> {transaction.payoutMethodId.upiDetails.name}</p>
                </div>
              )}
            </div>
          )}

          {transaction.status === 'pending' && (
            <>
              <div>
                <Label className=\"text-slate-300\">Admin Note (Optional)</Label>
                <Textarea
                  value={adminNote}
                  onChange={(e) => setAdminNote(e.target.value)}
                  placeholder=\"Add a note...\"
                  className=\"bg-slate-800 border-slate-700 text-white mt-2\"
                  rows={2}
                />
              </div>
              <div className=\"flex gap-2\">
                <Button
                  onClick={handleApprove}
                  disabled={loading}
                  className=\"flex-1 bg-green-500 hover:bg-green-600\"
                >
                  Approve
                </Button>
              </div>
              <div className=\"border-t border-slate-700 pt-4\">
                <Label className=\"text-slate-300\">Rejection Reason *</Label>
                <Textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder=\"Enter reason for rejection...\"
                  className=\"bg-slate-800 border-slate-700 text-white mt-2\"
                  rows={3}
                />
                <Button
                  onClick={handleReject}
                  disabled={loading || !rejectionReason.trim()}
                  className=\"w-full mt-2 bg-red-500 hover:bg-red-600\"
                >
                  Reject
                </Button>
              </div>
            </>
          )}

          {transaction.rejectionReason && (
            <div className=\"p-3 bg-red-500/10 border border-red-500/20 rounded\">
              <p className=\"text-red-400 text-sm\"><strong>Rejection Reason:</strong> {transaction.rejectionReason}</p>
            </div>
          )}
        </div>

        <DialogFooter>
          <Button onClick={onClose} variant=\"outline\" className=\"border-slate-700\">
            Close
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
