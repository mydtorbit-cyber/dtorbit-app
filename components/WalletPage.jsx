'use client';

import { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Clock, CheckCircle, XCircle, ArrowUpRight, ArrowDownRight, RefreshCw, Wallet, TrendingUp, Lock, Filter, ChevronDown } from 'lucide-react';
import { toast } from 'sonner';

export default function WalletPage() {
  const [transactions, setTransactions] = useState([]);
  const [wallet, setWallet] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchData();
  }, [typeFilter, statusFilter]);

  const fetchData = async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    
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

      // Fetch transactions with filters
      let url = '/api/transactions?';
      if (typeFilter !== 'all') url += `type=${typeFilter}&`;
      if (statusFilter !== 'all') url += `status=${statusFilter}`;
      
      const txRes = await fetch(url, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (txRes.ok) {
        const data = await txRes.json();
        setTransactions(data.transactions);
      }
      
      if (isRefresh) toast.success('Refreshed!');
    } catch (error) {
      toast.error('Failed to load transactions');
    } finally {
      setLoading(false);
      setRefreshing(false);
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
      <Badge className={`${config.color} border text-xs`}>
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

  const FilterButton = ({ value, current, onChange, children }) => (
    <button
      onClick={() => onChange(value)}
      className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
        current === value
          ? 'bg-cyan-500 text-white'
          : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
      }`}
    >
      {children}
    </button>
  );

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="grid grid-cols-3 gap-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-20 skeleton rounded-xl"></div>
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
          <h1 className="text-3xl font-bold text-white">Wallet</h1>
          <p className="text-slate-400 mt-1">Your INR wallet and transaction history</p>
        </div>
        <Button
          onClick={() => fetchData(true)}
          disabled={refreshing}
          variant="outline"
          className="border-slate-700"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Balance Cards - Mobile Optimized */}
      <div className="grid grid-cols-3 gap-2 md:gap-4">
        <Card className="bg-gradient-to-br from-cyan-500/10 to-blue-500/10 border-cyan-500/20">
          <CardContent className="p-3 md:pt-6 md:p-6">
            <div className="flex items-center gap-2 mb-1 md:mb-2">
              <Wallet className="w-4 h-4 text-cyan-400" />
              <p className="text-[10px] md:text-sm text-slate-400">Total</p>
            </div>
            <p className="text-sm md:text-2xl font-bold text-white truncate">
              {formatCurrency(wallet?.inr_total_balance).replace('₹', '')}
            </p>
            <p className="text-[10px] text-slate-500 hidden md:block">INR</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-green-500/10 to-emerald-500/10 border-green-500/20">
          <CardContent className="p-3 md:pt-6 md:p-6">
            <div className="flex items-center gap-2 mb-1 md:mb-2">
              <TrendingUp className="w-4 h-4 text-green-400" />
              <p className="text-[10px] md:text-sm text-slate-400">Available</p>
            </div>
            <p className="text-sm md:text-2xl font-bold text-green-400 truncate">
              {formatCurrency(wallet?.inr_available_balance).replace('₹', '')}
            </p>
            <p className="text-[10px] text-slate-500 hidden md:block">INR</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-orange-500/10 to-red-500/10 border-orange-500/20">
          <CardContent className="p-3 md:pt-6 md:p-6">
            <div className="flex items-center gap-2 mb-1 md:mb-2">
              <Lock className="w-4 h-4 text-orange-400" />
              <p className="text-[10px] md:text-sm text-slate-400">Locked</p>
            </div>
            <p className="text-sm md:text-2xl font-bold text-orange-400 truncate">
              {formatCurrency(wallet?.inr_locked_balance).replace('₹', '')}
            </p>
            <p className="text-[10px] text-slate-500 hidden md:block">INR</p>
          </CardContent>
        </Card>
      </div>

      {/* Transaction History */}
      <Card className="bg-slate-900/50 border-slate-800">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-white text-lg">History</CardTitle>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-1 px-3 py-1.5 bg-slate-800 rounded-lg text-slate-400 text-sm md:hidden"
              >
                <Filter className="w-4 h-4" />
                Filter
                <ChevronDown className={`w-3 h-3 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </button>
              <button
                onClick={() => fetchData(true)}
                disabled={refreshing}
                className="p-2 text-slate-400 hover:text-white transition-colors rounded-lg hover:bg-slate-800 md:hidden"
              >
                <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin' : ''}`} />
              </button>
            </div>
          </div>
          
          {/* Filters - Mobile Collapsible */}
          <div className={`${showFilters ? 'block' : 'hidden'} md:block mt-3`}>
            <div className="flex flex-wrap gap-2">
              <div className="flex gap-1">
                <FilterButton value="all" current={typeFilter} onChange={setTypeFilter}>All</FilterButton>
                <FilterButton value="deposit" current={typeFilter} onChange={setTypeFilter}>Deposits</FilterButton>
                <FilterButton value="withdrawal" current={typeFilter} onChange={setTypeFilter}>Withdrawals</FilterButton>
              </div>
              <div className="flex gap-1">
                <FilterButton value="all" current={statusFilter} onChange={setStatusFilter}>All</FilterButton>
                <FilterButton value="pending" current={statusFilter} onChange={setStatusFilter}>Pending</FilterButton>
                <FilterButton value="completed" current={statusFilter} onChange={setStatusFilter}>Done</FilterButton>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {transactions.length === 0 ? (
            <div className="text-center py-12">
              <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <Wallet className="w-8 h-8 text-slate-600" />
              </div>
              <p className="text-slate-400 font-medium">No transactions found</p>
              <p className="text-sm text-slate-500 mt-1">Your transactions will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx) => (
                <div 
                  key={tx._id} 
                  className="p-3 md:p-4 bg-slate-800/50 rounded-xl border border-slate-700/50 card-hover"
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 md:p-2.5 rounded-xl ${
                        tx.type === 'deposit' 
                          ? 'bg-green-500/10 text-green-400' 
                          : 'bg-red-500/10 text-red-400'
                      }`}>
                        {tx.type === 'deposit' ? (
                          <ArrowDownRight className="w-4 h-4 md:w-5 md:h-5" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4 md:w-5 md:h-5" />
                        )}
                      </div>
                      <div>
                        <p className="text-white font-semibold text-sm md:text-base">
                          {tx.type === 'deposit' ? 'Deposit' : 'Withdrawal'}
                        </p>
                        <p className="text-xs text-slate-400">
                          {new Date(tx.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`text-base md:text-lg font-bold ${
                        tx.type === 'deposit' ? 'text-green-400' : 'text-red-400'
                      }`}>
                        {tx.type === 'deposit' ? '+' : '-'}
                        {formatCurrency(tx.creditedInrAmount || tx.amount)}
                      </p>
                      <div className="mt-1">
                        {getStatusBadge(tx.status)}
                      </div>
                    </div>
                  </div>
                  
                  {/* Additional Details */}
                  {tx.type === 'deposit' && tx.usdtAmount && (
                    <div className="text-xs text-slate-500 bg-slate-900/50 rounded-lg px-3 py-2 mt-2">
                      <span className="text-slate-400">USDT:</span> {tx.usdtAmount} @ ₹{tx.conversionRate}
                    </div>
                  )}
                  
                  {tx.type === 'deposit' && tx.transactionHash && (
                    <div className="text-xs text-slate-500 bg-slate-900/50 rounded-lg px-3 py-2 mt-2 truncate">
                      <span className="text-slate-400">Hash:</span> 
                      <span className="font-mono ml-1">{tx.transactionHash.substring(0, 20)}...</span>
                    </div>
                  )}
                  
                  {tx.rejectionReason && (
                    <div className="mt-2 p-2 bg-red-500/10 border border-red-500/20 rounded-lg">
                      <p className="text-xs text-red-400">
                        <span className="font-semibold">Reason:</span> {tx.rejectionReason}
                      </p>
                    </div>
                  )}
                  
                  {tx.adminNote && (
                    <div className="mt-2 p-2 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                      <p className="text-xs text-blue-400">
                        <span className="font-semibold">Note:</span> {tx.adminNote}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
