'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Wallet, TrendingUp, Lock, Clock, CheckCircle, XCircle, ArrowUpRight, ArrowDownRight, RefreshCw, Loader2 } from 'lucide-react';
import { toast } from 'sonner';

export default function DashboardHome({ onNavigate }) {
  const [wallet, setWallet] = useState(null);
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const token = localStorage.getItem('token');
      
      // Fetch wallet
      const walletRes = await fetch('/api/wallet', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (walletRes.ok) {
        const data = await walletRes.json();
        setWallet(data.wallet);
      }

      // Fetch recent transactions
      const txRes = await fetch('/api/transactions/recent', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (txRes.ok) {
        const data = await txRes.json();
        setRecentTransactions(data.transactions || []);
      }
      
      if (isRefresh) toast.success('Refreshed!');
    } catch (error) {
      toast.error('Failed to load dashboard data');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const getStatusBadge = (status) => {
    const configs = {
      pending: { color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20', icon: Clock, label: 'PENDING' },
      completed: { color: 'bg-green-500/10 text-green-400 border-green-500/20', icon: CheckCircle, label: 'COMPLETED' },
      approved: { color: 'bg-green-500/10 text-green-400 border-green-500/20', icon: CheckCircle, label: 'APPROVED' },
      rejected: { color: 'bg-red-500/10 text-red-400 border-red-500/20', icon: XCircle, label: 'REJECTED' }
    };
    const config = configs[status] || configs.pending;
    const Icon = config.icon;
    return (
      <Badge className={`${config.color} border text-xs`}>
        <Icon className="w-3 h-3 mr-1" />
        {config.label}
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

  const handleNavigate = (tab) => {
    if (onNavigate) {
      onNavigate(tab);
    }
  };

  if (loading) {
    return (
      <div className="space-y-4">
        {/* Skeleton cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-32 skeleton rounded-xl"></div>
          ))}
        </div>
        <div className="h-64 skeleton rounded-xl"></div>
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header - Hidden on mobile */}
      <div className="hidden md:flex md:justify-between md:items-center">
        <div>
          <h1 className="text-3xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400 mt-1">Welcome back! Here's your wallet overview</p>
        </div>
        <button
          onClick={() => fetchData(true)}
          disabled={refreshing}
          className="p-2 text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-slate-800"
        >
          <RefreshCw className={`w-5 h-5 ${refreshing ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Main Balance Card - Mobile Hero */}
      <Card className="bg-gradient-to-br from-cyan-500/20 via-blue-500/15 to-purple-500/20 border-cyan-500/30 overflow-hidden relative">
        <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-cyan-500/20 to-blue-500/20 rounded-full blur-3xl -mr-20 -mt-20"></div>
        <CardContent className="pt-6 pb-6">
          <div className="flex items-center gap-3 mb-4">
            <div className="bg-gradient-to-r from-cyan-500 to-blue-500 p-3 rounded-xl">
              <Wallet className="w-6 h-6 text-white" />
            </div>
            <div>
              <p className="text-slate-400 text-sm">Total Balance</p>
              <p className="text-3xl md:text-4xl font-bold text-white">
                {formatCurrency(wallet?.inr_total_balance)}
              </p>
            </div>
          </div>
          
          {/* Mini balance cards */}
          <div className="grid grid-cols-2 gap-3 mt-4">
            <div className="bg-slate-900/50 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-1">
                <TrendingUp className="w-4 h-4 text-green-400" />
                <p className="text-xs text-slate-400">Available</p>
              </div>
              <p className="text-lg font-bold text-green-400">
                {formatCurrency(wallet?.inr_available_balance)}
              </p>
            </div>
            <div className="bg-slate-900/50 rounded-xl p-3">
              <div className="flex items-center gap-2 mb-1">
                <Lock className="w-4 h-4 text-orange-400" />
                <p className="text-xs text-slate-400">Locked</p>
              </div>
              <p className="text-lg font-bold text-orange-400">
                {formatCurrency(wallet?.inr_locked_balance)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Quick Actions - Working Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button 
          onClick={() => handleNavigate('deposit')}
          className="bg-gradient-to-r from-cyan-500 to-blue-500 p-4 rounded-xl text-white font-semibold flex items-center justify-center gap-2 touch-target active:scale-95 transition-transform"
        >
          <ArrowDownRight className="w-5 h-5" />
          Deposit USDT
        </button>
        <button 
          onClick={() => handleNavigate('withdraw')}
          className="bg-slate-800 border border-slate-700 p-4 rounded-xl text-white font-semibold flex items-center justify-center gap-2 touch-target active:scale-95 transition-transform"
        >
          <ArrowUpRight className="w-5 h-5" />
          Withdraw INR
        </button>
      </div>

      {/* Recent Transactions */}
      <Card className="bg-slate-900/50 border-slate-800">
        <CardHeader className="pb-2">
          <CardTitle className="text-white text-lg flex items-center justify-between">
            Recent Activity
            <button
              onClick={() => fetchData(true)}
              disabled={refreshing}
              className="p-2 text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-slate-800"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
            </button>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {recentTransactions.length === 0 ? (
            <div className="text-center py-8">
              <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Wallet className="w-8 h-8 text-slate-600" />
              </div>
              <p className="text-slate-400 font-medium">No transactions yet</p>
              <p className="text-sm text-slate-500 mt-1">Your activity will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {recentTransactions.map((tx) => (
                <div 
                  key={tx._id || tx.transactionId} 
                  className="flex items-center justify-between p-3 md:p-4 bg-slate-800/50 rounded-xl border border-slate-700/50"
                >
                  <div className="flex items-center gap-3">
                    <div className={`p-2.5 rounded-xl ${
                      tx.type === 'deposit' 
                        ? 'bg-green-500/10 text-green-400' 
                        : 'bg-red-500/10 text-red-400'
                    }`}>
                      {tx.type === 'deposit' ? (
                        <ArrowDownRight className="w-5 h-5" />
                      ) : (
                        <ArrowUpRight className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <p className="text-white font-semibold text-sm md:text-base">
                        {tx.type === 'deposit' ? 'Deposit' : 'Withdrawal'}
                      </p>
                      <p className="text-xs text-slate-400">
                        {tx.transactionId} • {new Date(tx.createdAt).toLocaleDateString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-bold text-sm md:text-base ${
                      tx.type === 'deposit' ? 'text-green-400' : 'text-red-400'
                    }`}>
                      {tx.type === 'deposit' ? '+' : '-'}
                      {formatCurrency(tx.inrAmount || tx.amount)}
                    </p>
                    {tx.type === 'deposit' && tx.usdtAmount && (
                      <p className="text-xs text-slate-500">{tx.usdtAmount} USDT</p>
                    )}
                    <div className="mt-1">
                      {getStatusBadge(tx.status)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
          
          {/* View All Button */}
          {recentTransactions.length > 0 && (
            <button
              onClick={() => handleNavigate('wallet')}
              className="w-full mt-4 py-3 text-cyan-400 font-medium text-sm hover:bg-slate-800/50 rounded-xl transition-colors"
            >
              View All Transactions →
            </button>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
