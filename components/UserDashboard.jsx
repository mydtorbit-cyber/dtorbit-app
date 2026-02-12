'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { Wallet, TrendingUp, Shield, Clock, CheckCircle, XCircle, LogOut, FileText, Copy, ArrowRight } from 'lucide-react';
import { useSettings } from '@/hooks/useSettings';
import PlaceOrderDialog from '@/components/PlaceOrderDialog';

export default function UserDashboard({ user, onLogout }) {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [showPlaceOrder, setShowPlaceOrder] = useState(false);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(false);
  const { settings } = useSettings();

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

  const copyWallet = (address) => {
    navigator.clipboard.writeText(address);
    toast.success('Wallet address copied!');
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
            {/* Live Rate Card */}
            <div className="space-y-6">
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
                      onClick={() => setShowPlaceOrder(true)}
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
          </TabsContent>

          <TabsContent value="orders">
            {loading ? (
              <div className="text-center text-white py-8">Loading orders...</div>
            ) : orders.length === 0 ? (
              <Card className="bg-slate-900/50 border-slate-800">
                <CardContent className="py-12 text-center">
                  <FileText className="w-12 h-12 text-slate-600 mx-auto mb-4" />
                  <p className="text-slate-400">No orders yet</p>
                  <p className="text-sm text-slate-500 mt-2">Your order history will appear here</p>
                </CardContent>
              </Card>
            ) : (
              <Card className="bg-slate-900/50 border-slate-800">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-white">Order History</CardTitle>
                      <CardDescription className="text-slate-400">Track your USDT orders</CardDescription>
                    </div>
                    <Button onClick={fetchOrders} variant="outline" className="border-slate-700">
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
            )}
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
