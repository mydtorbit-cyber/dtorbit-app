'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { ArrowRight, Wallet, TrendingUp, Shield, Clock, CheckCircle, XCircle, AlertCircle, LogOut, Settings, FileText, BarChart3, Copy, Upload, Eye, EyeOff } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { formatDistanceToNow } from 'date-fns';

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [user, setUser] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showPasswordChange, setShowPasswordChange] = useState(false);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    const token = localStorage.getItem('token');
    if (token) {
      try {
        const response = await fetch('/api/auth/me', {
          headers: {
            'Authorization': `Bearer ${token}`
          }
        });
        if (response.ok) {
          const data = await response.json();
          setUser(data.user);
          setIsLoggedIn(true);
          if (data.user.forcePasswordChange) {
            setShowPasswordChange(true);
          }
          await fetchSettings();
        } else {
          localStorage.removeItem('token');
        }
      } catch (error) {
        console.error('Auth check failed:', error);
        localStorage.removeItem('token');
      }
    }
    setLoading(false);
  };

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/settings');
      if (response.ok) {
        const data = await response.json();
        setSettings(data.settings);
      }
    } catch (error) {
      console.error('Failed to fetch settings:', error);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    setUser(null);
    toast.success('Logged out successfully');
  };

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
    return <AdminDashboard user={user} onLogout={handleLogout} settings={settings} fetchSettings={fetchSettings} />;
  }

  return <UserDashboard user={user} onLogout={handleLogout} settings={settings} />;
}

// ============= AUTH SCREEN =============
function AuthScreen({ onLoginSuccess }) {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isSignup ? '/api/auth/signup' : '/api/auth/login';
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        toast.success(isSignup ? 'Account created successfully!' : 'Logged in successfully!');
        onLoginSuccess();
      } else {
        toast.error(data.error || 'Authentication failed');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-gradient-to-r from-cyan-500 to-blue-500 p-3 rounded-2xl">
              <Wallet className="w-8 h-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold text-white mb-2">DT Orbit Exchange</h1>
          <p className="text-slate-400">Secure P2P USDT Trading Platform</p>
        </div>

        <Card className="bg-slate-900/50 border-slate-800 backdrop-blur-lg">
          <CardHeader>
            <CardTitle className="text-white">{isSignup ? 'Create Account' : 'Welcome Back'}</CardTitle>
            <CardDescription className="text-slate-400">
              {isSignup ? 'Sign up to start trading USDT' : 'Login to your account'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label className="text-slate-300">Email</Label>
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>
              <div>
                <Label className="text-slate-300">Password</Label>
                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    className="bg-slate-800 border-slate-700 text-white pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
              >
                {loading ? 'Please wait...' : (isSignup ? 'Create Account' : 'Login')}
                <ArrowRight className="ml-2 w-4 h-4" />
              </Button>
            </form>
            <div className="mt-4 text-center">
              <button
                onClick={() => setIsSignup(!isSignup)}
                className="text-cyan-400 hover:text-cyan-300 text-sm"
              >
                {isSignup ? 'Already have an account? Login' : "Don't have an account? Sign up"}
              </button>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

// ============= CHANGE PASSWORD SCREEN =============
function ChangePasswordScreen({ onSuccess }) {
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
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex items-center justify-center p-4">
      <Card className="w-full max-w-md bg-slate-900/50 border-slate-800 backdrop-blur-lg">
        <CardHeader>
          <CardTitle className="text-white">Change Password Required</CardTitle>
          <CardDescription className="text-slate-400">
            For security reasons, please change your password
          </CardDescription>
        </CardHeader>
        <CardContent>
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
              className="w-full bg-gradient-to-r from-cyan-500 to-blue-500"
            >
              {loading ? 'Changing...' : 'Change Password'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

// ============= USER DASHBOARD =============
function UserDashboard({ user, onLogout, settings }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showPlaceOrder, setShowPlaceOrder] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (activeTab === 'orders') {
      fetchOrders();
    }
  }, [activeTab]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/orders', {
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800">
      {/* Header */}
      <div className="bg-slate-900/50 backdrop-blur-lg border-b border-slate-800">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-gradient-to-r from-cyan-500 to-blue-500 p-2 rounded-xl">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-white">DT Orbit Exchange</h1>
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
            <TabsTrigger value="dashboard" className="data-[state=active]:bg-cyan-500 data-[state=active]:text-white">
              <TrendingUp className="w-4 h-4 mr-2" />
              Dashboard
            </TabsTrigger>
            <TabsTrigger value="orders" className="data-[state=active]:bg-cyan-500 data-[state=active]:text-white">
              <FileText className="w-4 h-4 mr-2" />
              Order History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dashboard">
            <DashboardTab settings={settings} onPlaceOrder={() => setShowPlaceOrder(true)} />
          </TabsContent>

          <TabsContent value="orders">
            <OrderHistoryTab orders={orders} loading={loading} onRefresh={fetchOrders} />
          </TabsContent>
        </Tabs>
      </div>

      {/* Place Order Dialog */}
      {showPlaceOrder && (
        <PlaceOrderDialog
          settings={settings}
          onClose={() => setShowPlaceOrder(false)}
          onSuccess={() => {
            setShowPlaceOrder(false);
            toast.success('Order placed successfully!');
            fetchOrders();
          }}
        />
      )}
    </div>
  );
}

// Dashboard Tab Component
function DashboardTab({ settings, onPlaceOrder }) {
  const copyWallet = (address) => {
    navigator.clipboard.writeText(address);
    toast.success('Wallet address copied!');
  };

  return (
    <div className="space-y-6">
      {/* Live Rate Card */}
      <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-500/20">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-cyan-400" />
            Live USDT Buy Rate
          </CardTitle>
          <CardDescription className="text-slate-400">Current exchange rate for INR</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-baseline gap-2">
            <span className="text-5xl font-bold text-white">₹{settings?.usdtBuyRate || '0'}</span>
            <span className="text-xl text-slate-400">/ USDT</span>
          </div>
          <div className="mt-6">
            <Button
              onClick={onPlaceOrder}
              size="lg"
              className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
            >
              <Wallet className="w-5 h-5 mr-2" />
              Place New Order
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Features */}
      <div className="grid md:grid-cols-3 gap-4">
        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="bg-cyan-500/10 p-3 rounded-lg">
                <Shield className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Secure Trading</h3>
                <p className="text-sm text-slate-400">100% Safe & Verified</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="bg-green-500/10 p-3 rounded-lg">
                <Clock className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Rate Lock</h3>
                <p className="text-sm text-slate-400">10 Minutes Guarantee</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="pt-6">
            <div className="flex items-center gap-3">
              <div className="bg-blue-500/10 p-3 rounded-lg">
                <Wallet className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <h3 className="text-white font-semibold">Fast Transfer</h3>
                <p className="text-sm text-slate-400">Quick INR Payments</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Wallet Addresses */}
      {settings?.walletAddresses && (
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Our Wallet Addresses</CardTitle>
            <CardDescription className="text-slate-400">Send USDT to these addresses</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            {settings.walletAddresses.TRC20 && (
              <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
                <div>
                  <p className="text-sm text-slate-400">TRC20 Network</p>
                  <p className="text-white font-mono text-sm">{settings.walletAddresses.TRC20}</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyWallet(settings.walletAddresses.TRC20)}
                  className="border-slate-700"
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            )}
            {settings.walletAddresses.BEP20 && (
              <div className="flex items-center justify-between p-3 bg-slate-800/50 rounded-lg">
                <div>
                  <p className="text-sm text-slate-400">BEP20 Network</p>
                  <p className="text-white font-mono text-sm">{settings.walletAddresses.BEP20}</p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => copyWallet(settings.walletAddresses.BEP20)}
                  className="border-slate-700"
                >
                  <Copy className="w-4 h-4" />
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Order History Tab Component
function OrderHistoryTab({ orders, loading, onRefresh }) {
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

  if (loading) {
    return <div className="text-center text-white py-8">Loading orders...</div>;
  }

  if (orders.length === 0) {
    return (
      <Card className="bg-slate-900/50 border-slate-800">
        <CardContent className="py-12 text-center">
          <FileText className="w-12 h-12 text-slate-600 mx-auto mb-4" />
          <p className="text-slate-400">No orders yet</p>
          <p className="text-sm text-slate-500 mt-2">Your order history will appear here</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="bg-slate-900/50 border-slate-800">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-white">Order History</CardTitle>
            <CardDescription className="text-slate-400">Track your USDT orders</CardDescription>
          </div>
          <Button onClick={onRefresh} variant="outline" className="border-slate-700">
            Refresh
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.orderId} className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
              <div className="flex items-center justify-between mb-3">
                <div>
                  <p className="text-white font-semibold">{order.orderId}</p>
                  <p className="text-xs text-slate-400">{new Date(order.createdAt).toLocaleString()}</p>
                </div>
                {getStatusBadge(order.status)}
              </div>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                <div>
                  <p className="text-slate-400">USDT Amount</p>
                  <p className="text-white font-semibold">{order.usdtAmount} USDT</p>
                </div>
                <div>
                  <p className="text-slate-400">INR Amount</p>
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
              </div>
              {order.rejectionReason && (
                <div className="mt-3 p-3 bg-red-500/10 border border-red-500/20 rounded">
                  <p className="text-red-400 text-sm"><strong>Rejection Reason:</strong> {order.rejectionReason}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

// Place Order Dialog Component  
function PlaceOrderDialog({ settings, onClose, onSuccess }) {
  const [usdtAmount, setUsdtAmount] = useState('');
  const [network, setNetwork] = useState('TRC20');
  const [transactionHash, setTransactionHash] = useState('');
  const [screenshot, setScreenshot] = useState(null);
  const [accountName, setAccountName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [bankName, setBankName] = useState('');
  const [upiId, setUpiId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('bank');
  const [loading, setLoading] = useState(false);

  const inrAmount = usdtAmount ? (parseFloat(usdtAmount) * settings?.usdtBuyRate).toFixed(2) : '0';
  const walletAddress = settings?.walletAddresses?.[network] || 'Not configured';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('usdtAmount', usdtAmount);
      formData.append('network', network);
      formData.append('transactionHash', transactionHash);
      
      if (paymentMethod === 'bank') {
        formData.append('accountName', accountName);
        formData.append('accountNumber', accountNumber);
        formData.append('ifscCode', ifscCode);
        formData.append('bankName', bankName);
      } else {
        formData.append('upiId', upiId);
      }

      if (screenshot) {
        formData.append('screenshot', screenshot);
      }

      const token = localStorage.getItem('token');
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (response.ok) {
        onSuccess();
      } else {
        toast.error(data.error || 'Failed to place order');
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
          <DialogTitle>Place New Order</DialogTitle>
          <DialogDescription className="text-slate-400">
            Fill in the details to sell your USDT
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* USDT Amount */}
          <div>
            <Label className="text-slate-300">USDT Amount *</Label>
            <Input
              type="number"
              step="0.01"
              placeholder="Enter amount"
              value={usdtAmount}
              onChange={(e) => setUsdtAmount(e.target.value)}
              required
              className="bg-slate-800 border-slate-700 text-white"
            />
            {usdtAmount && (
              <p className="text-sm text-cyan-400 mt-1">
                You will receive: ₹{inrAmount}
              </p>
            )}
            {settings?.maxOrderLimit && (
              <p className="text-xs text-slate-500 mt-1">
                Max limit: {settings.maxOrderLimit} USDT
              </p>
            )}
          </div>

          {/* Network */}
          <div>
            <Label className="text-slate-300">Network *</Label>
            <Select value={network} onValueChange={setNetwork}>
              <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                <SelectItem value="TRC20">TRC20 (Tron)</SelectItem>
                <SelectItem value="BEP20">BEP20 (BSC)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Wallet Address Display */}
          <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
            <p className="text-xs text-slate-400 mb-1">Send USDT to this address:</p>
            <div className="flex items-center justify-between">
              <p className="text-white font-mono text-sm break-all">{walletAddress}</p>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  navigator.clipboard.writeText(walletAddress);
                  toast.success('Address copied!');
                }}
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Transaction Hash */}
          <div>
            <Label className="text-slate-300">Transaction Hash *</Label>
            <Input
              type="text"
              placeholder="Paste your transaction hash"
              value={transactionHash}
              onChange={(e) => setTransactionHash(e.target.value)}
              required
              className="bg-slate-800 border-slate-700 text-white font-mono text-sm"
            />
          </div>

          {/* Screenshot Upload */}
          <div>
            <Label className="text-slate-300">Transaction Screenshot (Optional)</Label>
            <Input
              type="file"
              accept="image/*"
              onChange={(e) => setScreenshot(e.target.files[0])}
              className="bg-slate-800 border-slate-700 text-white"
            />
            <p className="text-xs text-slate-500 mt-1">Recommended for faster verification</p>
          </div>

          {/* Payment Method */}
          <div>
            <Label className="text-slate-300">Payment Method *</Label>
            <div className="flex gap-4 mt-2">
              <Button
                type="button"
                variant={paymentMethod === 'bank' ? 'default' : 'outline'}
                onClick={() => setPaymentMethod('bank')}
                className={paymentMethod === 'bank' ? 'bg-cyan-500' : 'border-slate-700'}
              >
                Bank Account
              </Button>
              <Button
                type="button"
                variant={paymentMethod === 'upi' ? 'default' : 'outline'}
                onClick={() => setPaymentMethod('upi')}
                className={paymentMethod === 'upi' ? 'bg-cyan-500' : 'border-slate-700'}
              >
                UPI
              </Button>
            </div>
          </div>

          {/* Bank Details or UPI */}
          {paymentMethod === 'bank' ? (
            <div className="space-y-3">
              <div>
                <Label className="text-slate-300">Account Holder Name *</Label>
                <Input
                  type="text"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  required
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>
              <div>
                <Label className="text-slate-300">Account Number *</Label>
                <Input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  required
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-slate-300">IFSC Code *</Label>
                  <Input
                    type="text"
                    value={ifscCode}
                    onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                    required
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
                <div>
                  <Label className="text-slate-300">Bank Name *</Label>
                  <Input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    required
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div>
              <Label className="text-slate-300">UPI ID *</Label>
              <Input
                type="text"
                placeholder="yourname@upi"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                required
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} className="border-slate-700">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-cyan-500 to-blue-500"
            >
              {loading ? 'Submitting...' : 'Place Order'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

// ============= ADMIN DASHBOARD =============
function AdminDashboard({ user, onLogout, settings, fetchSettings }) {
  const [activeTab, setActiveTab] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [stats, setStats] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);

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

  return (
    <div className=\"min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800\">
      {/* Header */}
      <div className=\"bg-slate-900/50 backdrop-blur-lg border-b border-slate-800\">
        <div className=\"container mx-auto px-4 py-4 flex items-center justify-between\">
          <div className=\"flex items-center gap-3\">
            <div className=\"bg-gradient-to-r from-purple-500 to-pink-500 p-2 rounded-xl\">
              <Shield className=\"w-6 h-6 text-white\" />
            </div>
            <div>
              <h1 className=\"text-xl font-bold text-white\">Admin Panel</h1>
              <p className=\"text-xs text-slate-400\">{user.email}</p>
            </div>
          </div>
          <Button
            onClick={onLogout}
            variant=\"outline\"
            className=\"border-slate-700 text-slate-300 hover:bg-slate-800\"
          >
            <LogOut className=\"w-4 h-4 mr-2\" />
            Logout
          </Button>
        </div>
      </div>

      {/* Main Content */}
      <div className=\"container mx-auto px-4 py-8\">
        <Tabs value={activeTab} onValueChange={setActiveTab} className=\"space-y-8\">
          <TabsList className=\"bg-slate-800/50 border border-slate-700\">
            <TabsTrigger value=\"orders\" className=\"data-[state=active]:bg-purple-500 data-[state=active]:text-white\">
              <FileText className=\"w-4 h-4 mr-2\" />
              Orders
            </TabsTrigger>
            <TabsTrigger value=\"stats\" className=\"data-[state=active]:bg-purple-500 data-[state=active]:text-white\">
              <BarChart3 className=\"w-4 h-4 mr-2\" />
              Statistics
            </TabsTrigger>
            <TabsTrigger value=\"settings\" className=\"data-[state=active]:bg-purple-500 data-[state=active]:text-white\">
              <Settings className=\"w-4 h-4 mr-2\" />
              Settings
            </TabsTrigger>
            <TabsTrigger value=\"logs\" className=\"data-[state=active]:bg-purple-500 data-[state=active]:text-white\">
              <FileText className=\"w-4 h-4 mr-2\" />
              Logs
            </TabsTrigger>
          </TabsList>

          <TabsContent value=\"orders\">
            <AdminOrdersTab
              orders={orders}
              loading={loading}
              statusFilter={statusFilter}
              setStatusFilter={setStatusFilter}
              onRefresh={fetchOrders}
              onSelectOrder={setSelectedOrder}
            />
          </TabsContent>

          <TabsContent value=\"stats\">
            <AdminStatsTab stats={stats} loading={loading} />
          </TabsContent>

          <TabsContent value=\"settings\">
            <AdminSettingsTab settings={settings} fetchSettings={fetchSettings} />
          </TabsContent>

          <TabsContent value=\"logs\">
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

// Admin Orders Tab
function AdminOrdersTab({ orders, loading, statusFilter, setStatusFilter, onRefresh, onSelectOrder }) {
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
        <Icon className=\"w-3 h-3 mr-1\" />
        {status.replace('_', ' ').toUpperCase()}
      </Badge>
    );
  };

  return (
    <Card className=\"bg-slate-900/50 border-slate-800\">
      <CardHeader>
        <div className=\"flex items-center justify-between flex-wrap gap-4\">
          <div>
            <CardTitle className=\"text-white\">All Orders</CardTitle>
            <CardDescription className=\"text-slate-400\">Manage and verify USDT orders</CardDescription>
          </div>
          <div className=\"flex items-center gap-2\">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className=\"w-[180px] bg-slate-800 border-slate-700 text-white\">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className=\"bg-slate-800 border-slate-700\">
                <SelectItem value=\"all\">All Orders</SelectItem>
                <SelectItem value=\"pending\">Pending</SelectItem>
                <SelectItem value=\"usdt_received\">USDT Received</SelectItem>
                <SelectItem value=\"inr_sent\">INR Sent</SelectItem>
                <SelectItem value=\"completed\">Completed</SelectItem>
                <SelectItem value=\"rejected\">Rejected</SelectItem>
              </SelectContent>
            </Select>
            <Button onClick={onRefresh} variant=\"outline\" className=\"border-slate-700\">
              Refresh
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        {loading ? (
          <div className=\"text-center text-white py-8\">Loading orders...</div>
        ) : orders.length === 0 ? (
          <div className=\"text-center py-12\">
            <FileText className=\"w-12 h-12 text-slate-600 mx-auto mb-4\" />
            <p className=\"text-slate-400\">No orders found</p>
          </div>
        ) : (
          <div className=\"space-y-4\">
            {orders.map((order) => (
              <div
                key={order.orderId}
                onClick={() => onSelectOrder(order)}
                className=\"p-4 bg-slate-800/50 rounded-lg border border-slate-700 hover:border-purple-500/50 cursor-pointer transition-colors\"
              >
                <div className=\"flex items-center justify-between mb-3\">
                  <div>
                    <p className=\"text-white font-semibold\">{order.orderId}</p>
                    <p className=\"text-xs text-slate-400\">{order.userId?.email}</p>
                    <p className=\"text-xs text-slate-500\">{new Date(order.createdAt).toLocaleString()}</p>
                  </div>
                  {getStatusBadge(order.status)}
                </div>
                <div className=\"grid grid-cols-2 md:grid-cols-5 gap-4 text-sm\">
                  <div>
                    <p className=\"text-slate-400\">USDT</p>
                    <p className=\"text-white font-semibold\">{order.usdtAmount}</p>
                  </div>
                  <div>
                    <p className=\"text-slate-400\">INR</p>
                    <p className=\"text-white font-semibold\">₹{order.inrAmount.toFixed(2)}</p>
                  </div>
                  <div>
                    <p className=\"text-slate-400\">Rate</p>
                    <p className=\"text-white font-semibold\">₹{order.lockedRate}</p>
                  </div>
                  <div>
                    <p className=\"text-slate-400\">Network</p>
                    <p className=\"text-white font-semibold\">{order.network}</p>
                  </div>
                  <div>
                    <p className=\"text-slate-400\">TxHash</p>
                    <p className=\"text-white font-mono text-xs truncate\">{order.transactionHash.substring(0, 12)}...</p>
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
  const [status, setStatus] = useState(order.status);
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
      <DialogContent className=\"bg-slate-900 border-slate-800 text-white max-w-3xl max-h-[90vh] overflow-y-auto\">
        <DialogHeader>
          <DialogTitle>Order Details - {order.orderId}</DialogTitle>
          <DialogDescription className=\"text-slate-400\">
            Review and manage order status
          </DialogDescription>
        </DialogHeader>

        <div className=\"space-y-4\">
          {/* User Info */}
          <Card className=\"bg-slate-800/50 border-slate-700\">
            <CardHeader>
              <CardTitle className=\"text-sm text-slate-300\">User Information</CardTitle>
            </CardHeader>
            <CardContent className=\"space-y-2 text-sm\">
              <div className=\"flex justify-between\">
                <span className=\"text-slate-400\">Email:</span>
                <span className=\"text-white\">{order.userId?.email}</span>
              </div>
              <div className=\"flex justify-between\">
                <span className=\"text-slate-400\">Order Date:</span>
                <span className=\"text-white\">{new Date(order.createdAt).toLocaleString()}</span>
              </div>
            </CardContent>
          </Card>

          {/* Transaction Details */}
          <Card className=\"bg-slate-800/50 border-slate-700\">
            <CardHeader>
              <CardTitle className=\"text-sm text-slate-300\">Transaction Details</CardTitle>
            </CardHeader>
            <CardContent className=\"space-y-2 text-sm\">
              <div className=\"flex justify-between\">
                <span className=\"text-slate-400\">USDT Amount:</span>
                <span className=\"text-white font-semibold\">{order.usdtAmount} USDT</span>
              </div>
              <div className=\"flex justify-between\">
                <span className=\"text-slate-400\">INR Amount:</span>
                <span className=\"text-white font-semibold\">₹{order.inrAmount.toFixed(2)}</span>
              </div>
              <div className=\"flex justify-between\">
                <span className=\"text-slate-400\">Locked Rate:</span>
                <span className=\"text-white\">₹{order.lockedRate}</span>
              </div>
              <div className=\"flex justify-between\">
                <span className=\"text-slate-400\">Network:</span>
                <span className=\"text-white\">{order.network}</span>
              </div>
              <div className=\"flex justify-between\">
                <span className=\"text-slate-400\">Wallet Address:</span>
                <span className=\"text-white font-mono text-xs\">{order.walletAddress}</span>
              </div>
              <div className=\"flex justify-between items-start\">
                <span className=\"text-slate-400\">Transaction Hash:</span>
                <div className=\"flex items-center gap-2\">
                  <span className=\"text-white font-mono text-xs break-all\">{order.transactionHash}</span>
                  <Button
                    size=\"sm\"
                    variant=\"ghost\"
                    onClick={() => {
                      navigator.clipboard.writeText(order.transactionHash);
                      toast.success('Hash copied!');
                    }}
                  >
                    <Copy className=\"w-3 h-3\" />
                  </Button>
                </div>
              </div>
              <div className=\"flex justify-between\">
                <span className=\"text-slate-400\">Rate Lock Expiry:</span>
                <span className=\"text-white text-xs\">{new Date(order.rateLockExpiry).toLocaleString()}</span>
              </div>
            </CardContent>
          </Card>

          {/* Bank Details */}
          <Card className=\"bg-slate-800/50 border-slate-700\">
            <CardHeader>
              <CardTitle className=\"text-sm text-slate-300\">Payment Details</CardTitle>
            </CardHeader>
            <CardContent className=\"space-y-2 text-sm\">
              {order.bankDetails?.upiId ? (
                <div className=\"flex justify-between\">
                  <span className=\"text-slate-400\">UPI ID:</span>
                  <span className=\"text-white\">{order.bankDetails.upiId}</span>
                </div>
              ) : (
                <>
                  <div className=\"flex justify-between\">
                    <span className=\"text-slate-400\">Account Name:</span>
                    <span className=\"text-white\">{order.bankDetails?.accountName}</span>
                  </div>
                  <div className=\"flex justify-between\">
                    <span className=\"text-slate-400\">Account Number:</span>
                    <span className=\"text-white font-mono\">{order.bankDetails?.accountNumber}</span>
                  </div>
                  <div className=\"flex justify-between\">
                    <span className=\"text-slate-400\">IFSC Code:</span>
                    <span className=\"text-white\">{order.bankDetails?.ifscCode}</span>
                  </div>
                  <div className=\"flex justify-between\">
                    <span className=\"text-slate-400\">Bank Name:</span>
                    <span className=\"text-white\">{order.bankDetails?.bankName}</span>
                  </div>
                </>
              )}
            </CardContent>
          </Card>

          {/* Status Management */}
          <Card className=\"bg-slate-800/50 border-slate-700\">
            <CardHeader>
              <CardTitle className=\"text-sm text-slate-300\">Update Status</CardTitle>
            </CardHeader>
            <CardContent className=\"space-y-3\">
              <div className=\"grid grid-cols-2 gap-2\">
                <Button
                  onClick={() => handleUpdateStatus('usdt_received')}
                  disabled={loading || order.status === 'usdt_received'}
                  className=\"bg-blue-500 hover:bg-blue-600\"
                >
                  Mark USDT Received
                </Button>
                <Button
                  onClick={() => handleUpdateStatus('inr_sent')}
                  disabled={loading || order.status === 'inr_sent'}
                  className=\"bg-purple-500 hover:bg-purple-600\"
                >
                  Mark INR Sent
                </Button>
                <Button
                  onClick={() => handleUpdateStatus('completed')}
                  disabled={loading || order.status === 'completed'}
                  className=\"bg-green-500 hover:bg-green-600\"
                >
                  Mark Completed
                </Button>
              </div>

              <div className=\"border-t border-slate-700 pt-3\">
                <Label className=\"text-slate-300\">Rejection Reason</Label>
                <Textarea
                  value={rejectionReason}
                  onChange={(e) => setRejectionReason(e.target.value)}
                  placeholder=\"Enter reason for rejection...\"
                  className=\"bg-slate-800 border-slate-700 text-white mt-2\"
                  rows={3}
                />
                <Button
                  onClick={() => handleUpdateStatus('rejected')}
                  disabled={loading || !rejectionReason.trim()}
                  className=\"w-full mt-2 bg-red-500 hover:bg-red-600\"
                >
                  Reject Order
                </Button>
              </div>
            </CardContent>
          </Card>

          {order.rejectionReason && (
            <div className=\"p-3 bg-red-500/10 border border-red-500/20 rounded\">
              <p className=\"text-red-400 text-sm\"><strong>Rejection Reason:</strong> {order.rejectionReason}</p>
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

// Admin Stats Tab
function AdminStatsTab({ stats, loading }) {
  if (loading) {
    return <div className=\"text-center text-white py-8\">Loading statistics...</div>;
  }

  return (
    <div className=\"grid md:grid-cols-2 lg:grid-cols-4 gap-6\">
      <Card className=\"bg-gradient-to-br from-blue-500/10 to-blue-600/10 border-blue-500/20\">
        <CardHeader>
          <CardTitle className=\"text-sm text-slate-300\">Total Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <p className=\"text-3xl font-bold text-white\">{stats?.totalOrders || 0}</p>
          <p className=\"text-xs text-slate-400 mt-2\">All time orders</p>
        </CardContent>
      </Card>

      <Card className=\"bg-gradient-to-br from-green-500/10 to-green-600/10 border-green-500/20\">
        <CardHeader>
          <CardTitle className=\"text-sm text-slate-300\">Completed Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <p className=\"text-3xl font-bold text-white\">{stats?.completedOrders || 0}</p>
          <p className=\"text-xs text-slate-400 mt-2\">Successfully completed</p>
        </CardContent>
      </Card>

      <Card className=\"bg-gradient-to-br from-yellow-500/10 to-yellow-600/10 border-yellow-500/20\">
        <CardHeader>
          <CardTitle className=\"text-sm text-slate-300\">Pending Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <p className=\"text-3xl font-bold text-white\">{stats?.pendingOrders || 0}</p>
          <p className=\"text-xs text-slate-400 mt-2\">Awaiting verification</p>
        </CardContent>
      </Card>

      <Card className=\"bg-gradient-to-br from-red-500/10 to-red-600/10 border-red-500/20\">
        <CardHeader>
          <CardTitle className=\"text-sm text-slate-300\">Rejected Orders</CardTitle>
        </CardHeader>
        <CardContent>
          <p className=\"text-3xl font-bold text-white\">{stats?.rejectedOrders || 0}</p>
          <p className=\"text-xs text-slate-400 mt-2\">Declined orders</p>
        </CardContent>
      </Card>

      <Card className=\"bg-gradient-to-br from-cyan-500/10 to-cyan-600/10 border-cyan-500/20 md:col-span-2\">
        <CardHeader>
          <CardTitle className=\"text-sm text-slate-300\">Total USDT Bought</CardTitle>
        </CardHeader>
        <CardContent>
          <p className=\"text-3xl font-bold text-white\">{stats?.totalUSDTBought || '0'} USDT</p>
          <p className=\"text-xs text-slate-400 mt-2\">Completed transactions</p>
        </CardContent>
      </Card>

      <Card className=\"bg-gradient-to-br from-purple-500/10 to-purple-600/10 border-purple-500/20 md:col-span-2\">
        <CardHeader>
          <CardTitle className=\"text-sm text-slate-300\">Total INR Paid</CardTitle>
        </CardHeader>
        <CardContent>
          <p className=\"text-3xl font-bold text-white\">₹{stats?.totalINRPaid || '0'}</p>
          <p className=\"text-xs text-slate-400 mt-2\">Total payments sent</p>
        </CardContent>
      </Card>

      <Card className=\"bg-gradient-to-br from-pink-500/10 to-pink-600/10 border-pink-500/20 md:col-span-2 lg:col-span-4\">
        <CardHeader>
          <CardTitle className=\"text-sm text-slate-300\">Estimated Profit (Rate Difference)</CardTitle>
        </CardHeader>
        <CardContent>
          <p className=\"text-4xl font-bold text-white\">₹{stats?.estimatedProfit || '0'}</p>
          <p className=\"text-xs text-slate-400 mt-2\">Based on current rate vs locked rates</p>
        </CardContent>
      </Card>
    </div>
  );
}

// Admin Settings Tab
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
    <div className=\"space-y-6\">
      {/* Buy Rate */}
      <Card className=\"bg-slate-900/50 border-slate-800\">
        <CardHeader>
          <CardTitle className=\"text-white\">USDT Buy Rate</CardTitle>
          <CardDescription className=\"text-slate-400\">Set the current buy rate for USDT</CardDescription>
        </CardHeader>
        <CardContent className=\"space-y-4\">
          <div>
            <Label className=\"text-slate-300\">Rate (INR per USDT)</Label>
            <Input
              type=\"number\"
              step=\"0.01\"
              value={usdtBuyRate}
              onChange={(e) => setUsdtBuyRate(e.target.value)}
              className=\"bg-slate-800 border-slate-700 text-white\"
            />
          </div>
          <Button
            onClick={handleUpdateRate}
            disabled={loading}
            className=\"bg-gradient-to-r from-purple-500 to-pink-500\"
          >
            Update Rate
          </Button>
        </CardContent>
      </Card>

      {/* Wallet Addresses */}
      <Card className=\"bg-slate-900/50 border-slate-800\">
        <CardHeader>
          <CardTitle className=\"text-white\">Wallet Addresses</CardTitle>
          <CardDescription className=\"text-slate-400\">Configure your receiving wallet addresses</CardDescription>
        </CardHeader>
        <CardContent className=\"space-y-4\">
          <div>
            <Label className=\"text-slate-300\">TRC20 Wallet Address</Label>
            <Input
              type=\"text\"
              value={trc20Wallet}
              onChange={(e) => setTrc20Wallet(e.target.value)}
              placeholder=\"Enter TRC20 wallet address\"
              className=\"bg-slate-800 border-slate-700 text-white font-mono\"
            />
          </div>
          <div>
            <Label className=\"text-slate-300\">BEP20 Wallet Address</Label>
            <Input
              type=\"text\"
              value={bep20Wallet}
              onChange={(e) => setBep20Wallet(e.target.value)}
              placeholder=\"Enter BEP20 wallet address\"
              className=\"bg-slate-800 border-slate-700 text-white font-mono\"
            />
          </div>
          <Button
            onClick={handleUpdateWallets}
            disabled={loading}
            className=\"bg-gradient-to-r from-purple-500 to-pink-500\"
          >
            Update Wallets
          </Button>
        </CardContent>
      </Card>

      {/* Max Order Limit */}
      <Card className=\"bg-slate-900/50 border-slate-800\">
        <CardHeader>
          <CardTitle className=\"text-white\">Max Order Limit</CardTitle>
          <CardDescription className=\"text-slate-400\">Set maximum USDT amount per transaction</CardDescription>
        </CardHeader>
        <CardContent className=\"space-y-4\">
          <div>
            <Label className=\"text-slate-300\">Max Amount (USDT)</Label>
            <Input
              type=\"number\"
              value={maxOrderLimit}
              onChange={(e) => setMaxOrderLimit(e.target.value)}
              className=\"bg-slate-800 border-slate-700 text-white\"
            />
          </div>
          <Button
            onClick={handleUpdateMaxLimit}
            disabled={loading}
            className=\"bg-gradient-to-r from-purple-500 to-pink-500\"
          >
            Update Limit
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

// Admin Logs Tab
function AdminLogsTab({ logs, loading }) {
  if (loading) {
    return <div className=\"text-center text-white py-8\">Loading logs...</div>;
  }

  if (logs.length === 0) {
    return (
      <Card className=\"bg-slate-900/50 border-slate-800\">
        <CardContent className=\"py-12 text-center\">
          <FileText className=\"w-12 h-12 text-slate-600 mx-auto mb-4\" />
          <p className=\"text-slate-400\">No activity logs</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className=\"bg-slate-900/50 border-slate-800\">
      <CardHeader>
        <CardTitle className=\"text-white\">Admin Activity Logs</CardTitle>
        <CardDescription className=\"text-slate-400\">Recent admin actions and changes</CardDescription>
      </CardHeader>
      <CardContent>
        <div className=\"space-y-3\">
          {logs.map((log) => (
            <div key={log._id} className=\"p-3 bg-slate-800/50 rounded-lg border border-slate-700\">
              <div className=\"flex items-center justify-between mb-2\">
                <span className=\"text-white font-semibold\">{log.action}</span>
                <span className=\"text-xs text-slate-400\">{formatDistanceToNow(new Date(log.timestamp), { addSuffix: true })}</span>
              </div>
              <p className=\"text-sm text-slate-400\">Admin: {log.adminId?.email}</p>
              {log.orderId && <p className=\"text-sm text-slate-400\">Order: {log.orderId}</p>}
              {log.details && Object.keys(log.details).length > 0 && (
                <pre className=\"text-xs text-slate-500 mt-2 p-2 bg-slate-900/50 rounded overflow-auto\">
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