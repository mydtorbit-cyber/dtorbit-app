'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { 
  Search, RefreshCw, User, Calendar, Gift, Wallet,
  ArrowDownCircle, ArrowUpCircle, Plus, Minus, Lock,
  Key, ChevronLeft, Loader2, Clock, CheckCircle, XCircle,
  Users as UsersIcon, X, ChevronRight, AlertTriangle, Ban, Eye
} from 'lucide-react';
import { toast } from 'sonner';

export default function UserManagement({ getAuthHeaders }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [userTransactions, setUserTransactions] = useState([]);
  const [loadingTx, setLoadingTx] = useState(false);
  const [actionSheet, setActionSheet] = useState({ open: false, type: '', amount: '', reason: '' });
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/users', { headers: getAuthHeaders() });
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

  const fetchUserTransactions = async (userId) => {
    setLoadingTx(true);
    try {
      const response = await fetch(`/api/admin/user/${userId}/transactions`, { headers: getAuthHeaders() });
      if (response.ok) {
        const data = await response.json();
        setUserTransactions(data.transactions || []);
      }
    } catch (error) {
      console.error('Failed to load transactions');
    } finally {
      setLoadingTx(false);
    }
  };

  const handleSelectUser = (user) => {
    setSelectedUser(user);
    fetchUserTransactions(user._id);
  };

  const handleAction = async () => {
    if (!actionSheet.reason.trim()) {
      toast.error('Reason is required');
      return;
    }

    setActionLoading(true);
    try {
      const response = await fetch('/api/admin/user/action', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          userId: selectedUser._id,
          action: actionSheet.type,
          amount: parseFloat(actionSheet.amount) || 0,
          reason: actionSheet.reason
        })
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(data.message || 'Action completed!');
        setActionSheet({ open: false, type: '', amount: '', reason: '' });
        
        const updatedUsers = await fetch('/api/admin/users', { headers: getAuthHeaders() });
        const userData = await updatedUsers.json();
        setUsers(userData.users || []);
        const updatedUser = userData.users?.find(u => u._id === selectedUser._id);
        if (updatedUser) setSelectedUser(updatedUser);
      } else {
        toast.error(data.error || 'Action failed');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setActionLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0
    }).format(amount || 0);
  };

  const filteredUsers = users.filter(user => 
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.referralCode?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status) => {
    const configs = {
      pending: { bg: 'bg-yellow-500/10', text: 'text-yellow-400', border: 'border-yellow-500/30' },
      completed: { bg: 'bg-green-500/10', text: 'text-green-400', border: 'border-green-500/30' },
      rejected: { bg: 'bg-red-500/10', text: 'text-red-400', border: 'border-red-500/30' }
    };
    const config = configs[status] || configs.pending;
    return (
      <Badge className={`${config.bg} ${config.text} ${config.border} border text-xs`}>
        {status?.toUpperCase()}
      </Badge>
    );
  };

  const actionTypes = [
    { type: 'add_balance', label: 'Add Balance', icon: Plus, color: 'bg-green-500', needsAmount: true },
    { type: 'deduct_balance', label: 'Deduct Balance', icon: Minus, color: 'bg-red-500', needsAmount: true },
    { type: 'add_bonus', label: 'Add Bonus', icon: Gift, color: 'bg-purple-500', needsAmount: true },
    { type: 'adjust_referral', label: 'Adjust Referral', icon: Wallet, color: 'bg-yellow-500', needsAmount: true },
    { type: 'block_user', label: 'Block User', icon: Ban, color: 'bg-red-600', needsAmount: false },
    { type: 'reset_password', label: 'Reset Password', icon: Key, color: 'bg-slate-600', needsAmount: false },
  ];

  // ===== USER LIST VIEW =====
  if (!selectedUser) {
    return (
      <div className="space-y-4 md:space-y-6">
        {/* Header & Search */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-blue-500/10">
              <UsersIcon className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg md:text-xl font-bold text-white">User Management</h2>
              <p className="text-xs text-slate-500">{filteredUsers.length} users</p>
            </div>
          </div>
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="relative flex-1 sm:w-64">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
              <Input
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10 bg-slate-800/50 border-slate-700 text-white"
              />
            </div>
            <Button onClick={fetchUsers} variant="outline" size="icon" className="border-slate-700">
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </Button>
          </div>
        </div>

        {loading && (
          <div className="flex flex-col items-center justify-center py-16">
            <Loader2 className="w-10 h-10 text-blue-500 animate-spin" />
            <p className="text-slate-500 mt-3">Loading users...</p>
          </div>
        )}

        {!loading && filteredUsers.length === 0 && (
          <div className="flex flex-col items-center justify-center py-16">
            <div className="p-4 bg-slate-800/50 rounded-full mb-4">
              <UsersIcon className="w-10 h-10 text-slate-600" />
            </div>
            <p className="text-slate-400 font-medium">No users found</p>
          </div>
        )}

        {/* ===== DESKTOP TABLE ===== */}
        {!loading && filteredUsers.length > 0 && (
          <Card className="hidden md:block bg-[#0f1419] border-slate-800/50">
            <CardContent className="p-0">
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-800">
                      <th className="text-left py-4 px-4 text-xs font-medium text-slate-500 uppercase">User</th>
                      <th className="text-left py-4 px-4 text-xs font-medium text-slate-500 uppercase">Referral Code</th>
                      <th className="text-left py-4 px-4 text-xs font-medium text-slate-500 uppercase">Joined</th>
                      <th className="text-right py-4 px-4 text-xs font-medium text-slate-500 uppercase">Balance</th>
                      <th className="text-right py-4 px-4 text-xs font-medium text-slate-500 uppercase">Referral</th>
                      <th className="text-right py-4 px-4 text-xs font-medium text-slate-500 uppercase">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr key={user._id} className="border-b border-slate-800/50 hover:bg-slate-800/20 transition-colors">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                              <User className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <p className="text-sm text-white font-medium">{user.email}</p>
                              {user.referredBy && (
                                <Badge className="bg-green-500/10 text-green-400 border-green-500/20 border text-xs mt-1">
                                  Referred
                                </Badge>
                              )}
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <Badge className="bg-purple-500/10 text-purple-400 border border-purple-500/20 font-mono">
                            {user.referralCode}
                          </Badge>
                        </td>
                        <td className="py-4 px-4 text-sm text-slate-400">
                          {new Date(user.createdAt).toLocaleDateString('en-IN')}
                        </td>
                        <td className="py-4 px-4 text-right">
                          <p className="text-lg font-bold text-cyan-400">
                            {formatCurrency(user.wallet?.inrTotalBalance || 0)}
                          </p>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <p className="text-sm text-purple-400">
                            {formatCurrency(user.referralBalance || 0)}
                          </p>
                        </td>
                        <td className="py-4 px-4 text-right">
                          <Button 
                            size="sm" 
                            onClick={() => handleSelectUser(user)}
                            className="bg-slate-700 hover:bg-slate-600"
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </CardContent>
          </Card>
        )}

        {/* ===== MOBILE CARDS ===== */}
        {!loading && filteredUsers.length > 0 && (
          <div className="md:hidden space-y-3">
            {filteredUsers.map((user) => (
              <button
                key={user._id}
                onClick={() => handleSelectUser(user)}
                className="w-full p-4 bg-slate-900/50 border border-slate-800 rounded-2xl text-left transition-all active:scale-[0.98] hover:border-slate-700"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center flex-shrink-0">
                    <User className="w-6 h-6 text-white" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-white font-medium truncate">{user.email}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <Badge className="bg-purple-500/10 text-purple-400 border border-purple-500/20 text-xs font-mono">
                        {user.referralCode}
                      </Badge>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-lg font-bold text-cyan-400">
                      {formatCurrency(user.wallet?.inrTotalBalance || 0)}
                    </p>
                    <ChevronRight className="w-4 h-4 text-slate-600 ml-auto mt-1" />
                  </div>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    );
  }

  // ===== USER DETAIL VIEW =====
  return (
    <div className="space-y-4 md:space-y-6">
      {/* Back Button */}
      <button 
        onClick={() => setSelectedUser(null)} 
        className="flex items-center gap-2 text-slate-400 hover:text-white transition-colors"
      >
        <ChevronLeft className="w-5 h-5" />
        <span>Back to Users</span>
      </button>

      {/* User Profile Card */}
      <Card className="bg-gradient-to-br from-blue-500/10 to-cyan-500/10 border-blue-500/30">
        <CardContent className="p-5 md:p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-4 md:gap-6">
            <div className="w-16 h-16 md:w-20 md:h-20 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center">
              <User className="w-8 h-8 md:w-10 md:h-10 text-white" />
            </div>
            <div className="flex-1">
              <p className="text-lg md:text-2xl font-bold text-white">{selectedUser.email}</p>
              <div className="flex flex-wrap items-center gap-2 mt-2">
                <Badge className="bg-purple-500/10 text-purple-400 border border-purple-500/20 text-xs">
                  <Gift className="w-3 h-3 mr-1" />
                  {selectedUser.referralCode}
                </Badge>
                <Badge className="bg-slate-700/50 text-slate-300 text-xs">
                  <Calendar className="w-3 h-3 mr-1" />
                  {new Date(selectedUser.createdAt).toLocaleDateString('en-IN')}
                </Badge>
                {selectedUser.referredBy && (
                  <Badge className="bg-green-500/10 text-green-400 border border-green-500/20 text-xs">
                    Referred User
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Wallet Balances */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 md:gap-4">
        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Total Balance</p>
            <p className="text-xl md:text-2xl font-bold text-white mt-1">
              {formatCurrency(selectedUser.wallet?.inrTotalBalance || 0)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Available</p>
            <p className="text-xl md:text-2xl font-bold text-green-400 mt-1">
              {formatCurrency(selectedUser.wallet?.inrAvailableBalance || 0)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Locked</p>
            <p className="text-xl md:text-2xl font-bold text-yellow-400 mt-1">
              {formatCurrency(selectedUser.wallet?.inrLockedBalance || 0)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="p-4">
            <p className="text-xs text-slate-500">Referral</p>
            <p className="text-xl md:text-2xl font-bold text-purple-400 mt-1">
              {formatCurrency(selectedUser.referralBalance || 0)}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Admin Actions */}
      <Card className="bg-[#0f1419] border-slate-800/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-white text-base">Admin Actions</CardTitle>
        </CardHeader>
        <CardContent>
          {/* Desktop: Horizontal buttons */}
          <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-3">
            {actionTypes.slice(0, 4).map((action) => {
              const Icon = action.icon;
              return (
                <Button 
                  key={action.type}
                  onClick={() => setActionSheet({ open: true, type: action.type, amount: '', reason: '' })}
                  className={`${action.color} hover:opacity-90 h-auto py-3`}
                >
                  <div className="flex flex-col items-center">
                    <Icon className="w-5 h-5 mb-1" />
                    <span className="text-xs">{action.label}</span>
                  </div>
                </Button>
              );
            })}
          </div>
          <div className="hidden md:grid grid-cols-2 gap-3 mt-3">
            {actionTypes.slice(4).map((action) => {
              const Icon = action.icon;
              return (
                <Button 
                  key={action.type}
                  onClick={() => setActionSheet({ open: true, type: action.type, amount: '', reason: '' })}
                  variant="outline"
                  className="border-slate-700 text-slate-300 hover:bg-slate-800 h-auto py-3"
                >
                  <Icon className="w-4 h-4 mr-2" />
                  {action.label}
                </Button>
              );
            })}
          </div>

          {/* Mobile: Grid buttons */}
          <div className="md:hidden grid grid-cols-2 gap-3">
            {actionTypes.slice(0, 4).map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.type}
                  onClick={() => setActionSheet({ open: true, type: action.type, amount: '', reason: '' })}
                  className={`${action.color} p-4 rounded-2xl text-white font-medium active:scale-[0.98] transition-all flex flex-col items-center gap-2`}
                >
                  <Icon className="w-6 h-6" />
                  <span className="text-sm">{action.label}</span>
                </button>
              );
            })}
          </div>
          <div className="md:hidden grid grid-cols-2 gap-3 mt-3">
            {actionTypes.slice(4).map((action) => {
              const Icon = action.icon;
              return (
                <button
                  key={action.type}
                  onClick={() => setActionSheet({ open: true, type: action.type, amount: '', reason: '' })}
                  className="bg-slate-800 p-4 rounded-2xl text-white font-medium active:scale-[0.98] transition-all flex items-center justify-center gap-2 border border-slate-700"
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-sm">{action.label}</span>
                </button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Transaction History */}
      <Card className="bg-[#0f1419] border-slate-800/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-white text-base">Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          {loadingTx ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-6 h-6 text-slate-400 animate-spin" />
            </div>
          ) : userTransactions.length === 0 ? (
            <div className="text-center py-8 text-slate-500">No transactions found</div>
          ) : (
            <div className="space-y-2 max-h-[400px] overflow-y-auto">
              {userTransactions.slice(0, 15).map((tx) => (
                <div key={tx._id} className="flex items-center justify-between p-3 bg-slate-800/30 rounded-xl">
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-xl ${
                      tx.type === 'deposit' ? 'bg-green-500/10 text-green-400' :
                      tx.type === 'withdrawal' ? 'bg-red-500/10 text-red-400' :
                      'bg-purple-500/10 text-purple-400'
                    }`}>
                      {tx.type === 'deposit' ? <ArrowDownCircle className="w-4 h-4" /> :
                       tx.type === 'withdrawal' ? <ArrowUpCircle className="w-4 h-4" /> :
                       <Gift className="w-4 h-4" />}
                    </div>
                    <div>
                      <p className="text-sm text-white capitalize">{tx.type?.replace('_', ' ')}</p>
                      <p className="text-xs text-slate-500">
                        {new Date(tx.createdAt).toLocaleDateString('en-IN')}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold ${
                      tx.type === 'deposit' || tx.type === 'referral_bonus' ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {tx.type === 'deposit' || tx.type === 'referral_bonus' ? '+' : '-'}
                      {formatCurrency(tx.inrAmount)}
                    </p>
                    {getStatusBadge(tx.status)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ===== ACTION MODAL/SHEET ===== */}
      {actionSheet.open && (
        <>
          {/* Desktop Modal */}
          <div className="hidden md:block">
            <div className="fixed inset-0 bg-black/60 z-[60]" onClick={() => setActionSheet({ ...actionSheet, open: false })} />
            <div className="fixed top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-[70] w-full max-w-md bg-slate-900 border border-slate-800 rounded-2xl p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-white capitalize">
                  {actionSheet.type?.replace('_', ' ')}
                </h3>
                <button onClick={() => setActionSheet({ ...actionSheet, open: false })} className="p-2 rounded-xl bg-slate-800 text-slate-400">
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                {actionTypes.find(a => a.type === actionSheet.type)?.needsAmount && (
                  <div>
                    <Label className="text-slate-300">Amount (INR)</Label>
                    <Input
                      type="number"
                      value={actionSheet.amount}
                      onChange={(e) => setActionSheet({ ...actionSheet, amount: e.target.value })}
                      className="bg-slate-800 border-slate-700 text-white mt-1"
                      placeholder="Enter amount"
                    />
                  </div>
                )}
                <div>
                  <Label className="text-slate-300">Reason (Required)</Label>
                  <Textarea
                    value={actionSheet.reason}
                    onChange={(e) => setActionSheet({ ...actionSheet, reason: e.target.value })}
                    className="bg-slate-800 border-slate-700 text-white mt-1"
                    placeholder="Enter reason..."
                  />
                </div>
                <Button
                  onClick={handleAction}
                  disabled={actionLoading || !actionSheet.reason.trim()}
                  className="w-full h-12 bg-orange-500 hover:bg-orange-600"
                >
                  {actionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CheckCircle className="w-5 h-5 mr-2" />Confirm</>}
                </Button>
              </div>
            </div>
          </div>

          {/* Mobile Bottom Sheet */}
          <div className="md:hidden">
            <div className="fixed inset-0 bg-black/70 z-[60]" onClick={() => setActionSheet({ ...actionSheet, open: false })} />
            <div className="fixed bottom-0 left-0 right-0 z-[70] bg-[#0f1419] border-t border-slate-800 rounded-t-3xl max-h-[80vh] overflow-y-auto safe-area-bottom animate-slideUp">
              <div className="p-4">
                <div className="w-10 h-1 bg-slate-700 rounded-full mx-auto mb-4" />

                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-white capitalize">
                    {actionSheet.type?.replace('_', ' ')}
                  </h3>
                  <button onClick={() => setActionSheet({ ...actionSheet, open: false })} className="p-2 rounded-xl bg-slate-800 text-slate-400">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-2xl p-4 mb-4">
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-sm text-yellow-400 font-semibold">Admin Action</p>
                      <p className="text-xs text-slate-400 mt-1">This action will be logged.</p>
                    </div>
                  </div>
                </div>

                <div className="space-y-4">
                  {actionTypes.find(a => a.type === actionSheet.type)?.needsAmount && (
                    <div>
                      <Label className="text-slate-300">Amount (INR)</Label>
                      <Input
                        type="number"
                        value={actionSheet.amount}
                        onChange={(e) => setActionSheet({ ...actionSheet, amount: e.target.value })}
                        className="h-12 bg-slate-800 border-slate-700 text-white rounded-xl mt-1 text-lg"
                        placeholder="Enter amount"
                      />
                    </div>
                  )}
                  <div>
                    <Label className="text-slate-300">Reason (Required)</Label>
                    <Textarea
                      value={actionSheet.reason}
                      onChange={(e) => setActionSheet({ ...actionSheet, reason: e.target.value })}
                      className="bg-slate-800 border-slate-700 text-white rounded-xl mt-1 min-h-[100px]"
                      placeholder="Enter reason..."
                    />
                  </div>
                  <Button
                    onClick={handleAction}
                    disabled={actionLoading || !actionSheet.reason.trim()}
                    className="w-full h-14 bg-orange-500 hover:bg-orange-600 text-lg font-semibold rounded-2xl"
                  >
                    {actionLoading ? <Loader2 className="w-5 h-5 animate-spin" /> : <><CheckCircle className="w-5 h-5 mr-2" />Confirm Action</>}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
