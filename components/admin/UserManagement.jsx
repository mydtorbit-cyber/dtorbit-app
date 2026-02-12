'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { 
  Search, RefreshCw, User, Mail, Calendar, Gift, Wallet,
  ArrowDownCircle, ArrowUpCircle, Plus, Minus, Lock, Unlock,
  Key, Eye, ChevronLeft, Loader2, Clock, CheckCircle, XCircle,
  Users as UsersIcon
} from 'lucide-react';
import { toast } from 'sonner';

export default function UserManagement({ getAuthHeaders }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [userTransactions, setUserTransactions] = useState([]);
  const [loadingTx, setLoadingTx] = useState(false);

  // Action dialog states
  const [actionDialog, setActionDialog] = useState({ open: false, type: '', amount: '', reason: '' });
  const [actionLoading, setActionLoading] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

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

  const fetchUserTransactions = async (userId) => {
    setLoadingTx(true);
    try {
      const response = await fetch(`/api/admin/user/${userId}/transactions`, {
        headers: getAuthHeaders()
      });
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
    if (!actionDialog.reason.trim()) {
      toast.error('Reason is required for all actions');
      return;
    }

    setActionLoading(true);
    try {
      const response = await fetch('/api/admin/user/action', {
        method: 'POST',
        headers: getAuthHeaders(),
        body: JSON.stringify({
          userId: selectedUser._id,
          action: actionDialog.type,
          amount: parseFloat(actionDialog.amount) || 0,
          reason: actionDialog.reason
        })
      });

      const data = await response.json();

      if (response.ok) {
        toast.success(data.message || 'Action completed successfully');
        setActionDialog({ open: false, type: '', amount: '', reason: '' });
        // Refresh user data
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
      minimumFractionDigits: 2
    }).format(amount || 0);
  };

  const filteredUsers = users.filter(user => 
    user.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    user.referralCode?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getStatusBadge = (status) => {
    const configs = {
      pending: { color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20', icon: Clock },
      completed: { color: 'bg-green-500/10 text-green-400 border-green-500/20', icon: CheckCircle },
      rejected: { color: 'bg-red-500/10 text-red-400 border-red-500/20', icon: XCircle }
    };
    const config = configs[status] || configs.pending;
    const Icon = config.icon;
    return (
      <Badge className={`${config.color} border text-xs`}>
        <Icon className="w-3 h-3 mr-1" />
        {status?.toUpperCase()}
      </Badge>
    );
  };

  // User List View
  if (!selectedUser) {
    return (
      <div className="space-y-6">
        {/* Search & Actions */}
        <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-500" />
            <Input
              placeholder="Search by email or referral code..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-slate-800/50 border-slate-700 text-white"
            />
          </div>
          <Button onClick={fetchUsers} variant="outline" className="border-slate-700">
            <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {/* Users Table */}
        <Card className="bg-[#0f1419] border-slate-800/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-white text-base flex items-center gap-2">
              <UsersIcon className="w-5 h-5 text-blue-400" />
              User Management ({filteredUsers.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 text-slate-400 animate-spin" />
              </div>
            ) : filteredUsers.length === 0 ? (
              <div className="text-center py-12 text-slate-400">
                <UsersIcon className="w-12 h-12 mx-auto mb-3 opacity-50" />
                <p>No users found</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-slate-800">
                      <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase">User</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase hidden sm:table-cell">Referral Code</th>
                      <th className="text-left py-3 px-4 text-xs font-medium text-slate-500 uppercase hidden md:table-cell">Joined</th>
                      <th className="text-right py-3 px-4 text-xs font-medium text-slate-500 uppercase">Balance</th>
                      <th className="text-right py-3 px-4 text-xs font-medium text-slate-500 uppercase">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => (
                      <tr 
                        key={user._id} 
                        className="border-b border-slate-800/50 hover:bg-slate-800/30 transition-colors"
                      >
                        <td className="py-3 px-4">
                          <div className="flex items-center gap-3">
                            <div className="w-9 h-9 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-full flex items-center justify-center">
                              <User className="w-4 h-4 text-white" />
                            </div>
                            <div>
                              <p className="text-sm text-white font-medium">{user.email}</p>
                              <p className="text-xs text-slate-500 sm:hidden">{user.referralCode}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-3 px-4 hidden sm:table-cell">
                          <Badge className="bg-purple-500/10 text-purple-400 border border-purple-500/20 font-mono">
                            {user.referralCode}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-sm text-slate-400 hidden md:table-cell">
                          {new Date(user.createdAt).toLocaleDateString('en-IN')}
                        </td>
                        <td className="py-3 px-4 text-right">
                          <p className="text-sm text-cyan-400 font-bold">
                            {formatCurrency(user.wallet?.inrTotalBalance || 0)}
                          </p>
                        </td>
                        <td className="py-3 px-4 text-right">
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
            )}
          </CardContent>
        </Card>
      </div>
    );
  }

  // User Detail View
  return (
    <div className="space-y-6">
      {/* Back Button */}
      <Button 
        onClick={() => setSelectedUser(null)} 
        variant="ghost" 
        className="text-slate-400 hover:text-white"
      >
        <ChevronLeft className="w-4 h-4 mr-1" />
        Back to Users
      </Button>

      {/* User Profile Header */}
      <Card className="bg-gradient-to-r from-blue-500/10 to-cyan-500/10 border-blue-500/30">
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6">
            <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center">
              <User className="w-10 h-10 text-white" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-white">{selectedUser.email}</h2>
              <div className="flex flex-wrap gap-3 mt-2">
                <Badge className="bg-purple-500/10 text-purple-400 border border-purple-500/20">
                  <Gift className="w-3 h-3 mr-1" />
                  {selectedUser.referralCode}
                </Badge>
                <Badge className="bg-slate-700/50 text-slate-300">
                  <Calendar className="w-3 h-3 mr-1" />
                  Joined {new Date(selectedUser.createdAt).toLocaleDateString('en-IN')}
                </Badge>
                {selectedUser.referredBy && (
                  <Badge className="bg-green-500/10 text-green-400 border border-green-500/20">
                    Referred User
                  </Badge>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Wallet Balances */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-[#0f1419] border-slate-800/50">
          <CardContent className="pt-4">
            <p className="text-xs text-slate-500 uppercase">INR Total</p>
            <p className="text-xl font-bold text-white mt-1">
              {formatCurrency(selectedUser.wallet?.inrTotalBalance || 0)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-[#0f1419] border-slate-800/50">
          <CardContent className="pt-4">
            <p className="text-xs text-slate-500 uppercase">INR Available</p>
            <p className="text-xl font-bold text-green-400 mt-1">
              {formatCurrency(selectedUser.wallet?.inrAvailableBalance || 0)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-[#0f1419] border-slate-800/50">
          <CardContent className="pt-4">
            <p className="text-xs text-slate-500 uppercase">INR Locked</p>
            <p className="text-xl font-bold text-yellow-400 mt-1">
              {formatCurrency(selectedUser.wallet?.inrLockedBalance || 0)}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-[#0f1419] border-slate-800/50">
          <CardContent className="pt-4">
            <p className="text-xs text-slate-500 uppercase">Referral Balance</p>
            <p className="text-xl font-bold text-purple-400 mt-1">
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
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            <Button 
              onClick={() => setActionDialog({ open: true, type: 'add_balance', amount: '', reason: '' })}
              className="bg-green-600 hover:bg-green-700 h-auto py-3"
            >
              <div className="flex flex-col items-center">
                <Plus className="w-5 h-5 mb-1" />
                <span className="text-xs">Add Balance</span>
              </div>
            </Button>
            <Button 
              onClick={() => setActionDialog({ open: true, type: 'deduct_balance', amount: '', reason: '' })}
              className="bg-red-600 hover:bg-red-700 h-auto py-3"
            >
              <div className="flex flex-col items-center">
                <Minus className="w-5 h-5 mb-1" />
                <span className="text-xs">Deduct Balance</span>
              </div>
            </Button>
            <Button 
              onClick={() => setActionDialog({ open: true, type: 'add_bonus', amount: '', reason: '' })}
              className="bg-purple-600 hover:bg-purple-700 h-auto py-3"
            >
              <div className="flex flex-col items-center">
                <Gift className="w-5 h-5 mb-1" />
                <span className="text-xs">Add Bonus</span>
              </div>
            </Button>
            <Button 
              onClick={() => setActionDialog({ open: true, type: 'adjust_referral', amount: '', reason: '' })}
              className="bg-yellow-600 hover:bg-yellow-700 h-auto py-3"
            >
              <div className="flex flex-col items-center">
                <Wallet className="w-5 h-5 mb-1" />
                <span className="text-xs">Adjust Referral</span>
              </div>
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-3 mt-3">
            <Button 
              onClick={() => setActionDialog({ open: true, type: 'block_user', amount: '', reason: '' })}
              variant="outline"
              className="border-red-500/30 text-red-400 hover:bg-red-500/10 h-auto py-3"
            >
              <Lock className="w-4 h-4 mr-2" />
              Block User
            </Button>
            <Button 
              onClick={() => setActionDialog({ open: true, type: 'reset_password', amount: '', reason: '' })}
              variant="outline"
              className="border-slate-700 text-slate-300 hover:bg-slate-800 h-auto py-3"
            >
              <Key className="w-4 h-4 mr-2" />
              Reset Password
            </Button>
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
            <div className="text-center py-8 text-slate-400">No transactions found</div>
          ) : (
            <div className="space-y-3 max-h-[400px] overflow-y-auto">
              {userTransactions.map((tx) => (
                <div 
                  key={tx._id}
                  className="flex items-center justify-between p-3 bg-slate-800/30 rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2 rounded-lg ${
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
                      <p className="text-xs text-slate-500">{tx.transactionId}</p>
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

      {/* Action Dialog */}
      <Dialog open={actionDialog.open} onOpenChange={(open) => !open && setActionDialog({ ...actionDialog, open: false })}>
        <DialogContent className="bg-slate-900 border-slate-800">
          <DialogHeader>
            <DialogTitle className="text-white capitalize">
              {actionDialog.type?.replace('_', ' ')}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {['add_balance', 'deduct_balance', 'add_bonus', 'adjust_referral'].includes(actionDialog.type) && (
              <div>
                <Label className="text-slate-300">Amount (INR)</Label>
                <Input
                  type="number"
                  value={actionDialog.amount}
                  onChange={(e) => setActionDialog({ ...actionDialog, amount: e.target.value })}
                  className="bg-slate-800 border-slate-700 text-white"
                  placeholder="Enter amount"
                />
              </div>
            )}
            <div>
              <Label className="text-slate-300">Reason (Required)</Label>
              <Textarea
                value={actionDialog.reason}
                onChange={(e) => setActionDialog({ ...actionDialog, reason: e.target.value })}
                className="bg-slate-800 border-slate-700 text-white"
                placeholder="Enter reason for this action..."
                rows={3}
              />
            </div>
          </div>
          <DialogFooter>
            <Button 
              variant="ghost" 
              onClick={() => setActionDialog({ ...actionDialog, open: false })}
              className="text-slate-400"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleAction}
              disabled={actionLoading || !actionDialog.reason.trim()}
              className="bg-orange-500 hover:bg-orange-600"
            >
              {actionLoading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : null}
              Confirm
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
