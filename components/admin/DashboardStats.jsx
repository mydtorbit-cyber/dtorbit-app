'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { 
  Users, TrendingUp, TrendingDown, Wallet, DollarSign, 
  Clock, CheckCircle, Percent, Gift, ArrowUpRight, ArrowDownRight,
  ChevronRight
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, LineChart, Line
} from 'recharts';

// Sample chart data - in production this would come from API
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
  { name: 'Week 1', revenue: 4000 },
  { name: 'Week 2', revenue: 3000 },
  { name: 'Week 3', revenue: 5000 },
  { name: 'Week 4', revenue: 2780 },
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

  const statCards = [
    {
      id: 'users',
      title: 'Total Users',
      value: stats?.totalUsers || 0,
      icon: Users,
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'from-blue-500/10 to-cyan-500/10',
      borderColor: 'border-blue-500/30',
      clickable: true,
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
      clickable: true,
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
      clickable: true,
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
      clickable: true,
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
      clickable: true,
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
      clickable: true,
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
      clickable: true,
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
      clickable: false
    },
  ];

  const handleCardClick = (card) => {
    if (card.clickable && card.navigateTo && onNavigate) {
      onNavigate(card.navigateTo);
    }
  };

  return (
    <div className="space-y-6">
      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <Card 
              key={index} 
              onClick={() => handleCardClick(stat)}
              className={`
                bg-gradient-to-br ${stat.bgColor} border ${stat.borderColor} 
                transition-all duration-300
                ${stat.clickable ? 'cursor-pointer hover:scale-[1.03] hover:shadow-lg hover:shadow-current/20' : ''}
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
                    <div className={`p-2 rounded-lg bg-gradient-to-br ${stat.color}`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    {stat.clickable && (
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

      {/* Charts Row */}
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Deposits & Withdrawals Chart */}
        <Card className="bg-[#0f1419] border-slate-800/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-white text-base flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-green-400" />
              Daily Transactions
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-[250px]">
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
                      borderRadius: '8px',
                      color: '#fff'
                    }} 
                  />
                  <Area type="monotone" dataKey="deposits" stroke="#22c55e" fillOpacity={1} fill="url(#colorDeposits)" />
                  <Area type="monotone" dataKey="withdrawals" stroke="#ef4444" fillOpacity={1} fill="url(#colorWithdrawals)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
            <div className="flex justify-center gap-6 mt-2">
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
            <div className="h-[250px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={12} />
                  <YAxis stroke="#64748b" fontSize={12} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#1e293b', 
                      border: '1px solid #334155',
                      borderRadius: '8px',
                      color: '#fff'
                    }} 
                  />
                  <Bar dataKey="revenue" fill="url(#revenueGradient)" radius={[4, 4, 0, 0]} />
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

      {/* Quick Actions */}
      <Card className="bg-[#0f1419] border-slate-800/50">
        <CardHeader className="pb-2">
          <CardTitle className="text-white text-base">Quick Summary</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-slate-800/30 rounded-xl p-4 text-center">
              <p className="text-xs text-slate-500 mb-1">Today's Deposits</p>
              <p className="text-xl font-bold text-green-400">{stats?.todayDeposits || 0}</p>
            </div>
            <div className="bg-slate-800/30 rounded-xl p-4 text-center">
              <p className="text-xs text-slate-500 mb-1">Today's Withdrawals</p>
              <p className="text-xl font-bold text-red-400">{stats?.todayWithdrawals || 0}</p>
            </div>
            <div className="bg-slate-800/30 rounded-xl p-4 text-center">
              <p className="text-xs text-slate-500 mb-1">Active Users (24h)</p>
              <p className="text-xl font-bold text-blue-400">{stats?.activeUsers24h || 0}</p>
            </div>
            <div className="bg-slate-800/30 rounded-xl p-4 text-center">
              <p className="text-xs text-slate-500 mb-1">Net Flow (INR)</p>
              <p className={`text-xl font-bold ${parseFloat(stats?.netFlowInr || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                {formatCurrency(stats?.netFlowInr || 0)}
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
