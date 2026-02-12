'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Users, TrendingUp, Wallet, DollarSign, 
  Clock, Percent, Gift, ArrowUpRight, ArrowDownRight,
  ChevronRight, AlertTriangle, Activity
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';

// Sample chart data
const depositChartData = [
  { name: 'Mon', deposits: 4000, withdrawals: 2400 },
  { name: 'Tue', deposits: 3000, withdrawals: 1398 },
  { name: 'Wed', deposits: 2000, withdrawals: 9800 },
  { name: 'Thu', deposits: 2780, withdrawals: 3908 },
  { name: 'Fri', deposits: 1890, withdrawals: 4800 },
  { name: 'Sat', deposits: 2390, withdrawals: 3800 },
  { name: 'Sun', deposits: 3490, withdrawals: 4300 },
];

const revenueData = [
  { name: 'W1', revenue: 4000 },
  { name: 'W2', revenue: 3000 },
  { name: 'W3', revenue: 5000 },
  { name: 'W4', revenue: 2780 },
];

export default function DashboardStats({ stats, onNavigate }) {
  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount || 0);
  };

  const formatNumber = (num) => {
    if (num >= 1000000) return (num / 1000000).toFixed(1) + 'M';
    if (num >= 1000) return (num / 1000).toFixed(1) + 'K';
    return num?.toString() || '0';
  };

  const handleCardClick = (navigateTo) => {
    if (navigateTo && onNavigate) {
      onNavigate(navigateTo);
    }
  };

  // Desktop stat cards config
  const desktopStats = [
    {
      id: 'users',
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: Users,
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'from-blue-500/10 to-cyan-500/10',
      borderColor: 'border-blue-500/30',
      navigateTo: 'users'
    },
    {
      id: 'usdt',
      title: 'Total USDT Received',
      value: `${formatNumber(stats?.totalDepositUsdt || 0)} USDT`,
      icon: ArrowDownRight,
      color: 'from-green-500 to-emerald-500',
      bgColor: 'from-green-500/10 to-emerald-500/10',
      borderColor: 'border-green-500/30',
      navigateTo: 'deposits'
    },
    {
      id: 'inr',
      title: 'Total INR Paid',
      value: formatCurrency(stats?.totalWithdrawalInr || 0),
      icon: ArrowUpRight,
      color: 'from-red-500 to-orange-500',
      bgColor: 'from-red-500/10 to-orange-500/10',
      borderColor: 'border-red-500/30',
      navigateTo: 'withdrawals'
    },
    {
      id: 'fees',
      title: 'Total Fees Collected',
      value: `${formatNumber(stats?.totalFeesCollected || 0)} USDT`,
      icon: Percent,
      color: 'from-purple-500 to-pink-500',
      bgColor: 'from-purple-500/10 to-pink-500/10',
      borderColor: 'border-purple-500/30',
      navigateTo: 'fees'
    },
    {
      id: 'referral',
      title: 'Referral Commission Paid',
      value: formatCurrency(stats?.totalReferralPaid || 0),
      icon: Gift,
      color: 'from-yellow-500 to-amber-500',
      bgColor: 'from-yellow-500/10 to-amber-500/10',
      borderColor: 'border-yellow-500/30',
      navigateTo: 'referral'
    },
    {
      id: 'pending-deposits',
      title: 'Pending Deposits',
      value: stats?.pendingDeposits || 0,
      icon: Clock,
      color: 'from-yellow-500 to-orange-500',
      bgColor: 'from-yellow-500/10 to-orange-500/10',
      borderColor: 'border-yellow-500/30',
      alert: (stats?.pendingDeposits || 0) > 0,
      navigateTo: 'deposits'
    },
    {
      id: 'pending-withdrawals',
      title: 'Pending Withdrawals',
      value: stats?.pendingWithdrawals || 0,
      icon: Clock,
      color: 'from-orange-500 to-red-500',
      bgColor: 'from-orange-500/10 to-red-500/10',
      borderColor: 'border-orange-500/30',
      alert: (stats?.pendingWithdrawals || 0) > 0,
      navigateTo: 'withdrawals'
    },
    {
      id: 'platform',
      title: 'Platform Balance',
      value: formatCurrency(stats?.totalPlatformBalanceInr || 0),
      icon: Wallet,
      color: 'from-cyan-500 to-blue-500',
      bgColor: 'from-cyan-500/10 to-blue-500/10',
      borderColor: 'border-cyan-500/30',
      navigateTo: null
    },
  ];

  // Mobile priority cards
  const mobilePriorityCards = [
    {
      id: 'pending-deposits',
      title: 'Pending Deposits',
      value: stats?.pendingDeposits || 0,
      icon: ArrowDownRight,
      gradient: 'from-yellow-500 to-orange-500',
      bgGradient: 'from-yellow-500/10 to-orange-500/10',
      borderColor: 'border-yellow-500/30',
      navigateTo: 'deposits',
      urgent: (stats?.pendingDeposits || 0) > 0
    },
    {
      id: 'pending-withdrawals',
      title: 'Pending Withdrawals',
      value: stats?.pendingWithdrawals || 0,
      icon: ArrowUpRight,
      gradient: 'from-orange-500 to-red-500',
      bgGradient: 'from-orange-500/10 to-red-500/10',
      borderColor: 'border-orange-500/30',
      navigateTo: 'withdrawals',
      urgent: (stats?.pendingWithdrawals || 0) > 0
    },
  ];

  const mobileMainStats = [
    {
      id: 'users',
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: Users,
      gradient: 'from-blue-500 to-cyan-500',
      bgGradient: 'from-blue-500/10 to-cyan-500/10',
      borderColor: 'border-blue-500/30',
      navigateTo: 'users'
    },
    {
      id: 'fees',
      title: 'Fees Collected',
      value: `${formatNumber(stats?.totalFeesCollected || 0)} USDT`,
      icon: Percent,
      gradient: 'from-purple-500 to-pink-500',
      bgGradient: 'from-purple-500/10 to-pink-500/10',
      borderColor: 'border-purple-500/30',
      navigateTo: 'fees'
    },
    {
      id: 'referral',
      title: 'Referral Paid',
      value: formatCurrency(stats?.totalReferralPaid || 0),
      icon: Gift,
      gradient: 'from-green-500 to-emerald-500',
      bgGradient: 'from-green-500/10 to-emerald-500/10',
      borderColor: 'border-green-500/30',
      navigateTo: 'referral'
    },
    {
      id: 'platform',
      title: 'Platform Balance',
      value: formatCurrency(stats?.totalPlatformBalanceInr || 0),
      icon: Wallet,
      gradient: 'from-cyan-500 to-blue-500',
      bgGradient: 'from-cyan-500/10 to-blue-500/10',
      borderColor: 'border-cyan-500/30',
      navigateTo: null
    },
  ];

  return (
    <div className="space-y-6">
      {/* ========================================
          DESKTOP LAYOUT (md and above)
          ======================================== */}
      
      {/* Desktop Stats Grid */}
      <div className="hidden md:grid grid-cols-2 lg:grid-cols-4 gap-4">
        {desktopStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card 
              key={stat.id}
              onClick={() => handleCardClick(stat.navigateTo)}
              className={`
                bg-gradient-to-br ${stat.bgColor} border ${stat.borderColor} 
                transition-all duration-300
                ${stat.navigateTo ? 'cursor-pointer hover:scale-[1.02] hover:shadow-lg' : ''}
              `}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-xs text-slate-400 font-medium uppercase tracking-wider">{stat.title}</p>
                    <p className={`text-2xl font-bold mt-2 bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`}>
                      {stat.value}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-1">
                    <div className={`p-2 rounded-xl bg-gradient-to-br ${stat.color}`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    {stat.navigateTo && (
                      <ChevronRight className="w-4 h-4 text-slate-500" />
                    )}
                  </div>
                </div>
                {stat.alert && (
                  <div className="mt-2 flex items-center gap-1">
                    <span className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></span>
                    <span className="text-xs text-yellow-400">Needs attention</span>
                  </div>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Desktop Charts Row */}
      <div className="hidden md:grid lg:grid-cols-2 gap-6">
        {/* Deposits & Withdrawals Chart */}
        <Card className="bg-[#0f1419] border-slate-800/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-white text-base flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-400" />
              Daily Transactions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={depositChartData}>
                  <defs>
                    <linearGradient id="colorDeposits" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22c55e" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#22c55e" stopOpacity={0}/>
                    </linearGradient>
                    <linearGradient id="colorWithdrawals" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ef4444" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1e293b', 
                      border: '1px solid #334155',
                      borderRadius: '12px',
                      color: '#fff'
                    }} 
                  />
                  <Area type="monotone" dataKey="deposits" stroke="#22c55e" strokeWidth={2} fillOpacity={1} fill="url(#colorDeposits)" />
                  <Area type="monotone" dataKey="withdrawals" stroke="#ef4444" strokeWidth={2} fillOpacity={1} fill="url(#colorWithdrawals)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-3">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-green-500 rounded-full"></div>
                <span className="text-xs text-slate-400">Deposits</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 bg-red-500 rounded-full"></div>
                <span className="text-xs text-slate-400">Withdrawals</span>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Revenue Chart */}
        <Card className="bg-[#0f1419] border-slate-800/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-white text-base flex items-center gap-2">
              <DollarSign className="w-5 h-5 text-yellow-400" />
              Revenue Trend (Fees)
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1e293b', 
                      border: '1px solid #334155',
                      borderRadius: '12px',
                      color: '#fff'
                    }} 
                  />
                  <Bar dataKey="revenue" fill="url(#revenueGradient)" radius={[6, 6, 0, 0]} />
                  <defs>
                    <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#f59e0b" />
                      <stop offset="100%" stopColor="#d97706" />
                    </linearGradient>
                  </defs>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Desktop Quick Summary */}
      <Card className="hidden md:block bg-[#0f1419] border-slate-800/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-white text-base flex items-center gap-2">
            <Activity className="w-5 h-5 text-cyan-400" />
            Quick Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-800/30 rounded-xl p-4 text-center">
              <p className="text-xs text-slate-500 mb-1">Today's Deposits</p>
              <p className="text-2xl font-bold text-green-400">{stats?.todayDeposits || 0}</p>
            </div>
            <div className="bg-slate-800/30 rounded-xl p-4 text-center">
              <p className="text-xs text-slate-500 mb-1">Today's Withdrawals</p>
              <p className="text-2xl font-bold text-red-400">{stats?.todayWithdrawals || 0}</p>
            </div>
            <div className="bg-slate-800/30 rounded-xl p-4 text-center">
              <p className="text-xs text-slate-500 mb-1">Active Users (24h)</p>
              <p className="text-2xl font-bold text-blue-400">{stats?.activeUsers24h || 0}</p>
            </div>
            <div className="bg-slate-800/30 rounded-xl p-4 text-center">
              <p className="text-xs text-slate-500 mb-1">Net Flow (INR)</p>
              <p className={`text-2xl font-bold ${(stats?.netFlowInr || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {formatCurrency(stats?.netFlowInr || 0)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* ========================================
          MOBILE LAYOUT (below md)
          ======================================== */}

      {/* Mobile Priority Cards */}
      <div className="md:hidden space-y-3">
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider px-1">
          Needs Attention
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {mobilePriorityCards.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                onClick={() => handleCardClick(card.navigateTo)}
                className={`
                  w-full p-4 rounded-2xl border transition-all duration-200
                  active:scale-[0.98] text-left
                  bg-gradient-to-br ${card.bgGradient} ${card.borderColor}
                  ${card.urgent ? 'animate-pulse-subtle' : ''}
                `}
              >
                <div className="flex items-start justify-between">
                  <div className={`p-2.5 rounded-xl bg-gradient-to-br ${card.gradient}`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  {card.urgent && (
                    <AlertTriangle className="w-4 h-4 text-yellow-400" />
                  )}
                </div>
                <div className="mt-3">
                  <p className={`text-3xl font-bold bg-gradient-to-r ${card.gradient} bg-clip-text text-transparent`}>
                    {card.value}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">{card.title}</p>
                </div>
                <ChevronRight className="w-4 h-4 text-slate-500 mt-2 ml-auto" />
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Today's Activity */}
      <div className="md:hidden bg-slate-800/30 rounded-2xl p-4">
        <h3 className="text-sm font-semibold text-white mb-3">Today's Activity</h3>
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-slate-900/50 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-green-400">{stats?.todayDeposits || 0}</p>
            <p className="text-xs text-slate-500">Deposits</p>
          </div>
          <div className="bg-slate-900/50 rounded-xl p-3 text-center">
            <p className="text-2xl font-bold text-red-400">{stats?.todayWithdrawals || 0}</p>
            <p className="text-xs text-slate-500">Withdrawals</p>
          </div>
        </div>
      </div>

      {/* Mobile Main Stats Grid */}
      <div className="md:hidden space-y-3">
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider px-1">
          Overview
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {mobileMainStats.map((card) => {
            const Icon = card.icon;
            return (
              <button
                key={card.id}
                onClick={() => handleCardClick(card.navigateTo)}
                disabled={!card.navigateTo}
                className={`
                  w-full p-4 rounded-2xl border transition-all duration-200
                  text-left
                  bg-gradient-to-br ${card.bgGradient} ${card.borderColor}
                  ${card.navigateTo ? 'active:scale-[0.98]' : 'cursor-default'}
                `}
              >
                <div className="flex items-start justify-between">
                  <div className={`p-2 rounded-xl bg-gradient-to-br ${card.gradient}`}>
                    <Icon className="w-4 h-4 text-white" />
                  </div>
                  {card.navigateTo && (
                    <ChevronRight className="w-4 h-4 text-slate-500" />
                  )}
                </div>
                <div className="mt-3">
                  <p className={`text-xl font-bold bg-gradient-to-r ${card.gradient} bg-clip-text text-transparent`}>
                    {card.value}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">{card.title}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Mobile Volume Summary */}
      <div className="md:hidden space-y-3">
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider px-1">
          Volume
        </h2>
        <Card className="bg-slate-800/30 border-slate-700/50">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center justify-between p-3 bg-green-500/10 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-green-500/20 rounded-lg">
                  <ArrowDownRight className="w-5 h-5 text-green-400" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Total USDT Received</p>
                  <p className="text-lg font-bold text-green-400">
                    {formatNumber(stats?.totalDepositUsdt || 0)} USDT
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between p-3 bg-red-500/10 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-red-500/20 rounded-lg">
                  <ArrowUpRight className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Total INR Paid Out</p>
                  <p className="text-lg font-bold text-red-400">
                    {formatCurrency(stats?.totalWithdrawalInr || 0)}
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
