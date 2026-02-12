'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Shield, LogOut, FileText, BarChart3, Settings, Clock, CheckCircle, XCircle, Copy } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { useSettings } from '@/hooks/useSettings';

export default function AdminDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const { settings, fetchSettings } = useSettings();

  useEffect(() => {
    if (activeTab === 'orders') {
      fetchOrders();
    } else if (activeTab === 'stats') {
      fetchStats();
    } else if (activeTab === 'logs') {
      fetchLogs();
    }
  }, [activeTab, statusFilter]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const url = `/api/admin/orders${statusFilter !== 'all' ? `?status=${statusFilter}` : ''}`;
      const response = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setOrders(data.orders);
      }
    } catch (error) {
      toast.error('Failed to fetch orders');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    setLoading(true);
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
      toast.error('Failed to fetch stats');
    } finally {
      setLoading(false);
    }
  };

  const fetchLogs = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/admin/logs', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setLogs(data.logs);
      }
    } catch (error) {
      toast.error('Failed to fetch logs');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const configs = {
      pending: { color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20', icon: Clock },
      usdt_received: { color: 'bg-blue-500/10 text-blue-400 border-blue-500/20', icon: CheckCircle },
      inr_sent: { color: 'bg-purple-500/10 text-purple-400 border-purple-500/20', icon: CheckCircle },
      completed: { color: 'bg-green-500/10 text-green-400 border-green-500/20', icon: CheckCircle },
      rejected: { color: 'bg-red-500/10 text-red-400 border-red-500/20', icon: XCircle }
    };
    const config = configs[status] || configs.pending;
    const Icon = config.icon;
    return (
      <Badge className={`${config.color} border`}>
        <Icon className="w-3 h-3 mr-1" />
        {status.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">
      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-lg border-b border-slate-800">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-purple-500 to-pink-500 p-2 rounded-xl">
              <Shield className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">Admin Panel</h1>
              <p className="text-xs text-slate-400">{user.email}</p>
            </div>
          </div>
          <Button
            onClick={onLogout}
            variant="outline"
            className="border-slate-700 text-slate-300 hover:bg-slate-800"
          >
            <LogOut className="w-4 h-4 mr-2" />
            Logout
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-8">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
          <TabsList className="bg-slate-800/50 border border-slate-700">
            <TabsTrigger value="orders" className="data-[state=active]:bg-purple-500 data-[state=active]:text-white">
              <FileText className="w-4 h-4 mr-2" />
              Orders
            </TabsTrigger>
            <TabsTrigger value="stats" className="data-[state=active]:bg-purple-500 data-[state=active]:text-white">
              <BarChart3 className="w-4 h-4 mr-2" />
              Statistics
            </TabsTrigger>
            <TabsTrigger value="settings" className="data-[state=active]:bg-purple-500 data-[state=active]:text-white">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </TabsTrigger>
            <TabsTrigger value="logs" className="data-[state=active]:bg-purple-500 data-[state=active]:text-white">
              <FileText className="w-4 h-4 mr-2" />
              Logs
            </TabsTrigger>
          </TabsList>

          <TabsContent value="orders">
            <AdminOrdersTab
              orders={orders}
              loading={loading}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              onRefresh={fetchOrders}
              onSelectOrder={setSelectedOrder}
              getStatusBadge={getStatusBadge}
            />
          </TabsContent>

          <TabsContent value="stats">
            <AdminStatsTab stats={stats} loading={loading} />
          </TabsContent>

          <TabsContent value="settings">
            <AdminSettingsTab settings={settings} fetchSettings={fetchSettings} />
          </TabsContent>

          <TabsContent value="logs">
            <AdminLogsTab logs={logs} loading={loading} />
          </TabsContent>
        </Tabs>
      </div>

      {/* Order Detail Dialog */}
      {selectedOrder && (
        <OrderDetailDialog
          order={selectedOrder}
          onClose={() => setSelectedOrder(null)}
          onUpdate={() => {
            setSelectedOrder(null);
            fetchOrders();
          }}
        />
      )}
    </div>
  );
}

// Orders Tab
function AdminOrdersTab({ orders, loading, statusFilter, setStatusFilter, onRefresh, onSelectOrder, getStatusBadge }) {
  return (
    <Card className="bg-slate-900/50 border-slate-800">
      <CardHeader>
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <CardTitle className="text-white">All Orders</CardTitle>
            <CardDescription className="text-slate-400">Manage and verify USDT orders</CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-[180px] bg-slate-800 border-slate-700 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                <SelectItem value="all">All Orders</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="usdt_received">USDT Received</SelectItem>
                <SelectItem value="inr_sent">INR Sent</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={onRefresh} variant="outline" className="border-slate-700">
              Refresh
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className="text-center text-white py-8">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-slate-600 mx-auto mb-4" />
            <p className="text-slate-400">No orders found</p>
          </div>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.orderId}
                onClick={() => onSelectOrder(order)}
                className="p-4 bg-slate-800/50 rounded-lg border border-slate-700 hover:border-purple-500/50 cursor-pointer transition-colors"
              >
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <p className="text-white font-semibold">{order.orderId}</p>
                    <p className="text-xs text-slate-400">{order.userId?.email}</p>
                    <p className="text-xs text-slate-500">{new Date(order.createdAt).toLocaleString()}</p>
                  </div>
                  {getStatusBadge(order.status)}
                </div>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-sm">
                  <div>
                    <p className="text-slate-400">USDT</p>
                    <p className="text-white font-semibold">{order.usdtAmount}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">INR</p>
                    <p className="text-white font-semibold">₹{order.inrAmount.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Rate</p>
                    <p className="text-white font-semibold">₹{order.lockedRate}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">Network</p>
                    <p className="text-white font-semibold">{order.network}</p>
                  </div>
                  <div>
                    <p className="text-slate-400">TxHash</p>
                    <p className="text-white font-mono text-xs truncate">{order.transactionHash.substring(0, 12)}...</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

// Order Detail Dialog
function OrderDetailDialog({ order, onClose, onUpdate }) {
  const [rejectionReason, setRejectionReason] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpdateStatus = async (newStatus) => {
    if (newStatus === 'rejected' && !rejectionReason.trim()) {
      toast.error('Please provide a rejection reason');
      return;
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch(`/api/admin/orders/${order.orderId}/status`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          status: newStatus,
          rejectionReason: newStatus === 'rejected' ? rejectionReason : undefined
        })
      });

      if (response.ok) {
        toast.success('Order status updated successfully');
        onUpdate();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to update order');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-800 text-white max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Order Details - {order.orderId}</DialogTitle>
          <DialogDescription className="text-slate-400">
            Review and manage order status
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-4">
          {/* User Info */}
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-sm text-slate-300">User Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Email:</span>
                <span className="text-white">{order.userId?.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Order Date:</span>
                <span className="text-white">{new Date(order.createdAt).toLocaleString()}</span>
              </div>
            </CardContent>
          </Card>

          {/* Transaction Details */}
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-sm text-slate-300">Transaction Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">USDT Amount:</span>
                <span className="text-white font-semibold">{order.usdtAmount} USDT</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">INR Amount:</span>
                <span className="text-white font-semibold">₹{order.inrAmount.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Locked Rate:</span>
                <span className="text-white">₹{order.lockedRate}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Network:</span>
                <span className="text-white">{order.network}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Wallet Address:</span>
                <span className="text-white font-mono text-xs">{order.walletAddress}</span>
              </div>
              <div className="flex justify-between items-start">
                <span className="text-slate-400">Transaction Hash:</span>
                <div className="flex items-center gap-2">
                  <span className="text-white font-mono text-xs break-all">{order.transactionHash}</span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => {
                      navigator.clipboard.writeText(order.transactionHash);
                      toast.success('Hash copied!');
                    }}
                  >
                    <Copy className="w-3 h-3" />
                  </Button>
                </div>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">Rate Lock Expiry:</span>
                <span className="text-white text-xs">{new Date(order.rateLockExpiry).toLocaleString()}</span>
              </div>
            </CardContent>
          </Card>

          {/* Bank Details */}
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-sm text-slate-300">Payment Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm">
              {order.bankDetails?.upiId ? (
                <div className="flex justify-between">
                  <span className="text-slate-400">UPI ID:</span>
                  <span className="text-white">{order.bankDetails.upiId}</span>
                </div>
              ) : (
                <>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Account Name:</span>
                    <span className="text-white">{order.bankDetails?.accountName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Account Number:</span>
                    <span className="text-white font-mono">{order.bankDetails?.accountNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">IFSC Code:</span>
                    <span className="text-white">{order.bankDetails?.ifscCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Bank Name:</span>
                    <span className="text-white">{order.bankDetails?.bankName}</span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Status Management */}
          <Card className="bg-slate-800/50 border-slate-700">
            <CardHeader>
              <CardTitle className="text-sm text-slate-300">Update Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <Button
                  onClick={() => handleUpdateStatus('usdt_received')}
                  disabled={loading || order.status === 'usdt_received'}
                  className="bg-blue-500 hover:bg-blue-600"
                >
                  Mark USDT Received
                </Button>
                <Button
                  onClick={() => handleUpdateStatus('inr_sent')}
                  disabled={loading || order.status === 'inr_sent'}
                  className="bg-purple-500 hover:bg-purple-600"
                >
                  Mark INR Sent
                </Button>
                <Button
                  onClick={() => handleUpdateStatus('completed')}
                  disabled={loading || order.status === 'completed'}
                  className="bg-green-500 hover:bg-green-600"
                >
                  Mark Completed
                </Button>
              </div>

              <div className="border-t border-slate-700 pt-3">
                <Label className="text-slate-300">Rejection Reason</Label>
                <Textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder="Enter reason for rejection..."
                  className="bg-slate-800 border-slate-700 text-white mt-2"
                  rows={3}
                />
                <Button
                  onClick={() => handleUpdateStatus('rejected')}
                  disabled={loading || !rejectionReason.trim()}
                  className="w-full mt-2 bg-red-500 hover:bg-red-600"
                >
                  Reject Order
                </Button>
              </div>
            </CardContent>
          </Card>

          {order.rejectionReason && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 rounded">
              <p className="text-red-400 text-sm"><strong>Rejection Reason:</strong> {order.rejectionReason}</p>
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

// Stats Tab
function AdminStatsTab({ stats, loading }) {
  if (loading) {
    return <div className="text-center text-white py-8">Loading statistics...</div>;
  }

  return (
    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
      <Card className="bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20">
        <CardHeader>
          <CardTitle className="text-sm text-slate-300">Total Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-white">{stats?.totalOrders || 0}</p>
          <p className="text-xs text-slate-400 mt-2">All time orders</p>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20">
        <CardHeader>
          <CardTitle className="text-sm text-slate-300">Completed Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-white">{stats?.completedOrders || 0}</p>
          <p className="text-xs text-slate-400 mt-2">Successfully completed</p>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-yellow-500/10 to-yellow-600/10 border-yellow-500/20">
        <CardHeader>
          <CardTitle className="text-sm text-slate-300">Pending Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-white">{stats?.pendingOrders || 0}</p>
          <p className="text-xs text-slate-400 mt-2">Awaiting verification</p>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-red-500/10 to-red-600/10 border-red-500/20">
        <CardHeader>
          <CardTitle className="text-sm text-slate-300">Rejected Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-white">{stats?.rejectedOrders || 0}</p>
          <p className="text-xs text-slate-400 mt-2">Declined orders</p>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-cyan-500/10 to-cyan-600/10 border-cyan-500/20 md:col-span-2">
        <CardHeader>
          <CardTitle className="text-sm text-slate-300">Total USDT Bought</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-white">{stats?.totalUSDTBought || '0'} USDT</p>
          <p className="text-xs text-slate-400 mt-2">Completed transactions</p>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-purple-500/10 to-purple-600/10 border-purple-500/20 md:col-span-2">
        <CardHeader>
          <CardTitle className="text-sm text-slate-300">Total INR Paid</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-3xl font-bold text-white">₹{stats?.totalINRPaid || '0'}</p>
          <p className="text-xs text-slate-400 mt-2">Total payments sent</p>
        </CardContent>
      </Card>

      <Card className="bg-gradient-to-br from-pink-500/10 to-pink-600/10 border-pink-500/20 md:col-span-2 lg:col-span-4">
        <CardHeader>
          <CardTitle className="text-sm text-slate-300">Estimated Profit (Rate Difference)</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-4xl font-bold text-white">₹{stats?.estimatedProfit || '0'}</p>
          <p className="text-xs text-slate-400 mt-2">Based on current rate vs locked rates</p>
        </CardContent>
      </Card>
    </div>
  );
}

// Settings Tab
function AdminSettingsTab({ settings, fetchSettings }) {
  const [usdtBuyRate, setUsdtBuyRate] = useState(settings?.usdtBuyRate || '');
  const [trc20Wallet, setTrc20Wallet] = useState(settings?.walletAddresses?.TRC20 || '');
  const [bep20Wallet, setBep20Wallet] = useState(settings?.walletAddresses?.BEP20 || '');
  const [maxOrderLimit, setMaxOrderLimit] = useState(settings?.maxOrderLimit || '');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (settings) {
      setUsdtBuyRate(settings.usdtBuyRate);
      setTrc20Wallet(settings.walletAddresses?.TRC20 || '');
      setBep20Wallet(settings.walletAddresses?.BEP20 || '');
      setMaxOrderLimit(settings.maxOrderLimit);
    }
  }, [settings]);

  const handleUpdateRate = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/settings/rate', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ usdtBuyRate: parseFloat(usdtBuyRate) })
      });

      if (response.ok) {
        toast.success('Buy rate updated successfully');
        fetchSettings();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to update rate');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateWallets = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/settings/wallets', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ TRC20: trc20Wallet, BEP20: bep20Wallet })
      });

      if (response.ok) {
        toast.success('Wallet addresses updated successfully');
        fetchSettings();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to update wallets');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateMaxLimit = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/settings/max-limit', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ maxOrderLimit: parseFloat(maxOrderLimit) })
      });

      if (response.ok) {
        toast.success('Max order limit updated successfully');
        fetchSettings();
      } else {
        const data = await response.json();
        toast.error(data.error || 'Failed to update limit');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Buy Rate */}
      <Card className="bg-slate-900/50 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white">USDT Buy Rate</CardTitle>
          <CardDescription className="text-slate-400">Set the current buy rate for USDT</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-slate-300">Rate (INR per USDT)</Label>
            <Input
              type="number"
              step="0.01"
              value={usdtBuyRate}
              onChange={(e) => setUsdtBuyRate(e.target.value)}
              className="bg-slate-800 border-slate-700 text-white"
            />
          </div>
          <Button
            onClick={handleUpdateRate}
            disabled={loading}
            className="bg-gradient-to-r from-purple-500 to-pink-500"
          >
            Update Rate
          </Button>
        </CardContent>
      </Card>

      {/* Wallet Addresses */}
      <Card className="bg-slate-900/50 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white">Wallet Addresses</CardTitle>
          <CardDescription className="text-slate-400">Configure your receiving wallet addresses</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-slate-300">TRC20 Wallet Address</Label>
            <Input
              type="text"
              value={trc20Wallet}
              onChange={(e) => setTrc20Wallet(e.target.value)}
              placeholder="Enter TRC20 wallet address"
              className="bg-slate-800 border-slate-700 text-white font-mono"
            />
          </div>
          <div>
            <Label className="text-slate-300">BEP20 Wallet Address</Label>
            <Input
              type="text"
              value={bep20Wallet}
              onChange={(e) => setBep20Wallet(e.target.value)}
              placeholder="Enter BEP20 wallet address"
              className="bg-slate-800 border-slate-700 text-white font-mono"
            />
          </div>
          <Button
            onClick={handleUpdateWallets}
            disabled={loading}
            className="bg-gradient-to-r from-purple-500 to-pink-500"
          >
            Update Wallets
          </Button>
        </CardContent>
      </Card>

      {/* Max Order Limit */}
      <Card className="bg-slate-900/50 border-slate-800">
        <CardHeader>
          <CardTitle className="text-white">Max Order Limit</CardTitle>
          <CardDescription className="text-slate-400">Set maximum USDT amount per transaction</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <Label className="text-slate-300">Max Amount (USDT)</Label>
            <Input
              type="number"
              value={maxOrderLimit}
              onChange={(e) => setMaxOrderLimit(e.target.value)}
              className="bg-slate-800 border-slate-700 text-white"
            />
          </div>
          <Button
            onClick={handleUpdateMaxLimit}
            disabled={loading}
            className="bg-gradient-to-r from-purple-500 to-pink-500"
          >
            Update Limit
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

// Logs Tab
function AdminLogsTab({ logs, loading }) {
  if (loading) {
    return <div className="text-center text-white py-8">Loading logs...</div>;
  }

  if (logs.length === 0) {
    return (
      <Card className="bg-slate-900/50 border-slate-800">
        <CardContent className="py-12 text-center">
          <FileText className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">No activity logs</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-slate-900/50 border-slate-800">
      <CardHeader>
        <CardTitle className="text-white">Admin Activity Logs</CardTitle>
        <CardDescription className="text-slate-400">Recent admin actions and changes</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {logs.map((log) => (
            <div key={log._id} className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
              <div className="flex items-center justify-between mb-2">
                <span className="text-white font-semibold">{log.action}</span>
                <span className="text-xs text-slate-400">{formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}</span>
              </div>
              <p className="text-sm text-slate-400">Admin: {log.adminId?.email}</p>
              {log.orderId && <p className="text-sm text-slate-400">Order: {log.orderId}</p>}
              {log.details && Object.keys(log.details).length > 0 && (
                <pre className="text-xs text-slate-500 mt-2 p-2 bg-slate-900/50 rounded overflow-auto">
                  {JSON.stringify(log.details, null, 2)}
                </pre>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
