'use client';

import { Card, CardContent } from '@/components/ui/card';
import { 
  Users, TrendingUp, TrendingDown, Wallet, DollarSign, 
  Clock, CheckCircle, Percent, Gift, ArrowUpRight, ArrowDownRight,
  ChevronRight, AlertTriangle
} from 'lucide-react';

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

  // Priority cards - Pending items at top
  const pendingCards = [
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

  const mainStats = [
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

  const handleCardClick = (navigateTo) => {
    if (navigateTo && onNavigate) {
      onNavigate(navigateTo);
    }
  };

  return (
    <div className="space-y-4">
      {/* ===== PENDING ITEMS - PRIORITY SECTION ===== */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider px-1">
          Needs Attention
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {pendingCards.map((card) => {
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
                    <span className="flex items-center gap-1 text-xs text-yellow-400">
                      <AlertTriangle className="w-3 h-3" />
                    </span>
                  )}
                </div>
                <div className="mt-3">
                  <p className={`text-3xl font-bold bg-gradient-to-r ${card.gradient} bg-clip-text text-transparent`}>
                    {card.value}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">{card.title}</p>
                </div>
                <div className="flex items-center justify-end mt-2">
                  <ChevronRight className="w-4 h-4 text-slate-500" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ===== TODAY'S ACTIVITY ===== */}
      <div className="bg-slate-800/30 rounded-2xl p-4">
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

      {/* ===== MAIN STATS GRID ===== */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider px-1">
          Overview
        </h2>
        <div className="grid grid-cols-2 gap-3">
          {mainStats.map((card) => {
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

      {/* ===== VOLUME SUMMARY ===== */}
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider px-1">
          Volume Summary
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

            <div className="flex items-center justify-between p-3 bg-cyan-500/10 rounded-xl">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-cyan-500/20 rounded-lg">
                  <TrendingUp className="w-5 h-5 text-cyan-400" />
                </div>
                <div>
                  <p className="text-xs text-slate-400">Net Flow (INR)</p>
                  <p className={`text-lg font-bold ${(stats?.netFlowInr || 0) >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {formatCurrency(stats?.netFlowInr || 0)}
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
