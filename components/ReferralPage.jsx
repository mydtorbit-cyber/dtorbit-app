'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Copy, Check, Users, Gift, Wallet, TrendingUp, RefreshCw, Share2, Loader2, ArrowUpRight, ArrowDownRight, Clock, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function ReferralPage() {
  const [referralData, setReferralData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [withdrawing, setWithdrawing] = useState(false);

  useEffect(() => {
    fetchReferralData();
  }, []);

  const fetchReferralData = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/referral', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (response.ok) {
        const data = await response.json();
        setReferralData(data.referral);
      }
    } catch (error) {
      toast.error('Failed to load referral data');
    } finally {
      setLoading(false);
    }
  };

  const copyReferralCode = () => {
    if (referralData?.code) {
      navigator.clipboard.writeText(referralData.code);
      setCopied(true);
      toast.success('Referral code copied!');
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const shareReferral = () => {
    if (referralData?.code) {
      const shareText = `Join DT Orbit Exchange using my referral code: ${referralData.code}`;
      if (navigator.share) {
        navigator.share({
          title: 'DT Orbit Referral',
          text: shareText,
          url: window.location.origin
        });
      } else {
        navigator.clipboard.writeText(shareText);
        toast.success('Referral link copied!');
      }
    }
  };

  const handleWithdraw = async (e) => {
    e.preventDefault();
    
    const amount = parseFloat(withdrawAmount);
    if (!amount || amount <= 0) {
      toast.error('Enter valid amount');
      return;
    }

    if (amount > (referralData?.balance || 0)) {
      toast.error('Insufficient referral balance');
      return;
    }

    if (amount < (referralData?.settings?.minWithdrawal || 100)) {
      toast.error(`Minimum withdrawal is ₹${referralData?.settings?.minWithdrawal || 100}`);
      return;
    }

    setWithdrawing(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/referral/withdraw', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({ amount })
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Withdrawal request submitted!');
        setWithdrawAmount('');
        fetchReferralData();
      } else {
        toast.error(data.error || 'Failed to withdraw');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setWithdrawing(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount || 0);
  };

  const getStatusBadge = (status) => {
    const configs = {
      pending: { color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20', icon: Clock },
      completed: { color: 'bg-green-500/10 text-green-400 border-green-500/20', icon: CheckCircle },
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

  if (loading) {
    return (
      <div className="space-y-4">
        <div className="h-32 skeleton rounded-xl"></div>
        <div className="h-48 skeleton rounded-xl"></div>
      </div>
    );
  }

  if (!referralData?.settings?.enabled) {
    return (
      <Card className="bg-slate-900/50 border-slate-800">
        <CardContent className="py-12 text-center">
          <Gift className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-white mb-2">Referral Program</h3>
          <p className="text-slate-400">Referral program is currently disabled</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header - Hidden on mobile */}
      <div className="hidden md:block">
        <h1 className="text-3xl font-bold text-white">Referral Program</h1>
        <p className="text-slate-400 mt-1">Earn rewards by inviting friends</p>
      </div>

      {/* Referral Code Card */}
      <Card className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/30">
        <CardContent className="py-6">
          <div className="flex flex-col items-center text-center">
            <div className="p-3 bg-purple-500/20 rounded-full mb-4">
              <Gift className="w-8 h-8 text-purple-400" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Your Referral Code</h3>
            <div className="flex items-center gap-2 bg-slate-900/50 rounded-xl px-6 py-3">
              <p className="text-2xl font-mono font-bold text-purple-400 tracking-wider">
                {referralData?.code}
              </p>
              <Button 
                size="sm" 
                variant="ghost" 
                onClick={copyReferralCode}
                className="hover:bg-purple-500/20"
              >
                {copied ? (
                  <Check className="w-5 h-5 text-green-400" />
                ) : (
                  <Copy className="w-5 h-5 text-purple-400" />
                )}
              </Button>
            </div>
            <Button 
              onClick={shareReferral}
              className="mt-4 bg-gradient-to-r from-purple-500 to-pink-500"
            >
              <Share2 className="w-4 h-4 mr-2" />
              Share & Invite Friends
            </Button>
            <p className="text-sm text-slate-400 mt-3">
              Earn {referralData?.settings?.commissionType === 'percentage' 
                ? `${referralData?.settings?.commissionValue}%` 
                : `₹${referralData?.settings?.commissionValue}`
              } on each deposit by your referrals
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-4 h-4 text-cyan-400" />
              <span className="text-xs text-slate-400">Referrals</span>
            </div>
            <p className="text-2xl font-bold text-white">{referralData?.referredUsers || 0}</p>
          </CardContent>
        </Card>
        <Card className="bg-slate-900/50 border-slate-800">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-2 mb-1">
              <TrendingUp className="w-4 h-4 text-green-400" />
              <span className="text-xs text-slate-400">Total Earned</span>
            </div>
            <p className="text-xl font-bold text-green-400">{formatCurrency(referralData?.totalEarnings)}</p>
          </CardContent>
        </Card>
        <Card className="bg-gradient-to-br from-purple-500/10 to-pink-500/10 border-purple-500/20 col-span-2">
          <CardContent className="pt-4 pb-4">
            <div className="flex items-center gap-2 mb-1">
              <Wallet className="w-4 h-4 text-purple-400" />
              <span className="text-xs text-slate-400">Available Balance</span>
            </div>
            <p className="text-2xl font-bold text-purple-400">{formatCurrency(referralData?.balance)}</p>
          </CardContent>
        </Card>
      </div>

      {/* Withdraw Section */}
      {(referralData?.balance || 0) > 0 && (
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader className="pb-2">
            <CardTitle className="text-white text-lg">Withdraw Referral Earnings</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleWithdraw} className="space-y-4">
              <div>
                <Label className="text-slate-300 text-sm">Amount (INR)</Label>
                <div className="flex gap-2">
                  <Input
                    type="number"
                    value={withdrawAmount}
                    onChange={(e) => setWithdrawAmount(e.target.value)}
                    placeholder={`Min ₹${referralData?.settings?.minWithdrawal || 100}`}
                    className="bg-slate-800 border-slate-700 text-white h-12 rounded-xl"
                  />
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setWithdrawAmount(referralData?.balance?.toString() || '0')}
                    className="border-purple-500/30 text-purple-400 h-12"
                  >
                    Max
                  </Button>
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  Min: ₹{referralData?.settings?.minWithdrawal || 100}
                </p>
              </div>
              <Button
                type="submit"
                disabled={withdrawing || !withdrawAmount}
                className="w-full bg-gradient-to-r from-purple-500 to-pink-500 h-12"
              >
                {withdrawing ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  <>
                    <ArrowUpRight className="w-4 h-4 mr-2" />
                    Withdraw to Main Wallet
                  </>
                )}
              </Button>
            </form>
          </CardContent>
        </Card>
      )}

      {/* Referral History */}
      <Card className="bg-slate-900/50 border-slate-800">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between">
            <CardTitle className="text-white text-lg">Referral History</CardTitle>
            <Button
              onClick={fetchReferralData}
              variant="ghost"
              size="sm"
              className="text-slate-400"
            >
              <RefreshCw className="w-4 h-4" />
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          {!referralData?.transactions || referralData.transactions.length === 0 ? (
            <div className="text-center py-8">
              <Gift className="w-12 h-12 text-slate-600 mx-auto mb-3" />
              <p className="text-slate-400">No referral earnings yet</p>
              <p className="text-sm text-slate-500 mt-1">Share your code to start earning!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {referralData.transactions.map((tx) => (
                <div 
                  key={tx._id}
                  className="p-4 bg-slate-800/50 rounded-xl border border-slate-700/50"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className={`p-2 rounded-xl ${
                        tx.type === 'referral_bonus' 
                          ? 'bg-green-500/10 text-green-400'
                          : 'bg-orange-500/10 text-orange-400'
                      }`}>
                        {tx.type === 'referral_bonus' ? (
                          <ArrowDownRight className="w-5 h-5" />
                        ) : (
                          <ArrowUpRight className="w-5 h-5" />
                        )}
                      </div>
                      <div>
                        <p className="text-white font-semibold text-sm">
                          {tx.type === 'referral_bonus' ? 'Bonus Earned' : 'Withdrawal'}
                        </p>
                        {tx.sourceUserId?.email && (
                          <p className="text-xs text-slate-400">
                            From: {tx.sourceUserId.email.substring(0, 3)}***
                          </p>
                        )}
                        <p className="text-xs text-slate-500">
                          {new Date(tx.createdAt).toLocaleDateString('en-IN', {
                            day: 'numeric',
                            month: 'short',
                            hour: '2-digit',
                            minute: '2-digit'
                          })}
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold ${
                        tx.type === 'referral_bonus' ? 'text-green-400' : 'text-orange-400'
                      }`}>
                        {tx.type === 'referral_bonus' ? '+' : '-'}{formatCurrency(tx.inrAmount)}
                      </p>
                      {tx.status && getStatusBadge(tx.status)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
