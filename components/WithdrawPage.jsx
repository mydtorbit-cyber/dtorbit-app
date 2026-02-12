'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowUpRight, Wallet, CreditCard, Building2, AlertCircle, Loader2, Info, Plus, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function WithdrawPage({ onNavigate, onSuccess }) {
  const [amount, setAmount] = useState('');
  const [payoutMethodId, setPayoutMethodId] = useState('');
  const [payoutMethods, setPayoutMethods] = useState([]);
  const [wallet, setWallet] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);
  const [dataLoading, setDataLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const token = localStorage.getItem('token');

      const walletRes = await fetch('/api/wallet', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (walletRes.ok) {
        const data = await walletRes.json();
        setWallet(data.wallet);
      }

      const methodsRes = await fetch('/api/payout-methods', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (methodsRes.ok) {
        const data = await methodsRes.json();
        setPayoutMethods(data.payoutMethods || []);
        if (data.payoutMethods && data.payoutMethods.length > 0) {
          setPayoutMethodId(data.payoutMethods[0]._id);
        }
      }

      const settingsRes = await fetch('/api/settings');
      if (settingsRes.ok) {
        const data = await settingsRes.json();
        setSettings(data.settings);
      }
    } catch (error) {
      toast.error('Failed to load data');
    } finally {
      setDataLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (payoutMethods.length === 0) {
      toast.error('Please add a payout method first');
      return;
    }

    const amountNum = parseFloat(amount);
    if (amountNum > (wallet?.inr_available_balance || 0)) {
      toast.error('Insufficient balance');
      return;
    }

    if (settings) {
      if (amountNum < settings.minWithdrawal) {
        toast.error(`Minimum withdrawal is ₹${settings.minWithdrawal}`);
        return;
      }
      if (amountNum > settings.maxWithdrawal) {
        toast.error(`Maximum withdrawal is ₹${settings.maxWithdrawal}`);
        return;
      }
    }

    setLoading(true);
    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/withdrawal', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          amount: amountNum,
          payoutMethodId
        })
      });

      const data = await response.json();

      if (response.ok) {
        const selectedMethod = payoutMethods.find(m => m._id === payoutMethodId);
        setSubmitted(true);
        setSubmittedData({
          transactionId: data.transaction?.transactionId,
          amount: amountNum,
          method: selectedMethod
        });
        toast.success('Withdrawal request submitted!');
      } else {
        toast.error(data.error || 'Failed to submit withdrawal');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const selectedMethod = payoutMethods.find(m => m._id === payoutMethodId);

  const formatCurrency = (value) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(value || 0);
  };

  const setMaxAmount = () => {
    const max = Math.min(
      wallet?.inr_available_balance || 0,
      settings?.maxWithdrawal || Infinity
    );
    setAmount(max.toString());
  };

  const resetForm = () => {
    setSubmitted(false);
    setSubmittedData(null);
    setAmount('');
    fetchData();
  };

  if (dataLoading) {
    return (
      <div className="space-y-4">
        <div className="h-32 skeleton rounded-xl"></div>
        <div className="h-64 skeleton rounded-xl"></div>
      </div>
    );
  }

  // Success State
  if (submitted && submittedData) {
    return (
      <div className="space-y-4 md:space-y-6">
        <Card className="bg-green-500/10 border-green-500/30">
          <CardContent className="py-8">
            <div className="flex flex-col items-center text-center">
              <div className="p-4 bg-green-500/20 rounded-full mb-4">
                <CheckCircle className="w-12 h-12 text-green-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Withdrawal Submitted!</h2>
              <p className="text-green-400/70 text-sm mb-6">
                Your withdrawal request has been submitted and is pending admin approval.
              </p>
              
              <div className="w-full max-w-sm space-y-3">
                <div className="bg-slate-900/50 rounded-xl p-4 text-left">
                  <p className="text-xs text-slate-400 mb-1">Transaction ID</p>
                  <p className="text-white font-mono text-sm">{submittedData.transactionId}</p>
                </div>
                <div className="bg-slate-900/50 rounded-xl p-4 text-left">
                  <p className="text-xs text-slate-400 mb-1">Amount</p>
                  <p className="text-red-400 font-bold text-xl">{formatCurrency(submittedData.amount)}</p>
                </div>
                <div className="bg-slate-900/50 rounded-xl p-4 text-left">
                  <p className="text-xs text-slate-400 mb-1">Payout To</p>
                  {submittedData.method?.type === 'bank' ? (
                    <div>
                      <p className="text-white font-semibold">{submittedData.method.bankDetails?.bankName}</p>
                      <p className="text-slate-400 text-sm">A/C: ••••{submittedData.method.bankDetails?.accountNumber?.slice(-4)}</p>
                    </div>
                  ) : (
                    <div>
                      <p className="text-white font-semibold">UPI</p>
                      <p className="text-slate-400 text-sm">{submittedData.method?.upiDetails?.upiId}</p>
                    </div>
                  )}
                </div>
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
                  <p className="text-yellow-400 text-sm">
                    ⏳ Status: <span className="font-bold">PENDING</span>
                  </p>
                  <p className="text-yellow-400/70 text-xs mt-1">
                    Amount has been locked. INR will be sent after admin approval.
                  </p>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <Button
                  onClick={resetForm}
                  variant="outline"
                  className="border-slate-700 text-slate-300"
                >
                  New Withdrawal
                </Button>
                <Button
                  onClick={onSuccess}
                  className="bg-gradient-to-r from-cyan-500 to-blue-500"
                >
                  View History
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      {/* Header - Hidden on mobile */}
      <div className="hidden md:block">
        <h1 className="text-3xl font-bold text-white">Withdraw INR</h1>
        <p className="text-slate-400 mt-1">Request withdrawal to your bank/UPI</p>
      </div>

      {/* Balance Card */}
      <Card className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border-green-500/30">
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-green-500/20 rounded-xl">
                <Wallet className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-xs text-slate-400">Available Balance</p>
                <p className="text-2xl font-bold text-white">
                  {formatCurrency(wallet?.inr_available_balance)}
                </p>
              </div>
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={setMaxAmount}
              className="border-green-500/30 text-green-400 hover:bg-green-500/10"
            >
              Max
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* No Payout Methods Warning */}
      {payoutMethods.length === 0 ? (
        <Card className="bg-yellow-500/10 border-yellow-500/30">
          <CardContent className="py-6">
            <div className="flex flex-col items-center text-center">
              <div className="p-3 bg-yellow-500/20 rounded-full mb-4">
                <CreditCard className="w-8 h-8 text-yellow-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">No Payout Method</h3>
              <p className="text-yellow-400/70 text-sm mb-4">
                Please add a bank account or UPI ID to withdraw funds
              </p>
              <Button 
                onClick={() => onNavigate && onNavigate('payout-methods')}
                className="bg-yellow-500 hover:bg-yellow-600 text-black font-semibold"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Payout Method
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <>
          {/* Main Form */}
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-lg">Withdrawal Details</CardTitle>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Amount */}
                <div>
                  <Label className="text-slate-300 text-sm">Amount (INR)</Label>
                  <Input
                    type="number"
                    step="1"
                    min="1"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                    placeholder="Enter INR amount"
                    className="bg-slate-800 border-slate-700 text-white h-12 text-base rounded-xl"
                  />
                  {settings && (
                    <p className="text-xs text-slate-500 mt-1">
                      Min: ₹{settings.minWithdrawal} • Max: ₹{settings.maxWithdrawal}
                    </p>
                  )}
                </div>

                {/* Payout Method Selection */}
                <div>
                  <Label className="text-slate-300 text-sm mb-2 block">Select Payout Method</Label>
                  <div className="space-y-2">
                    {payoutMethods.map((method) => (
                      <button
                        key={method._id}
                        type="button"
                        onClick={() => setPayoutMethodId(method._id)}
                        className={`w-full p-3 rounded-xl border-2 transition-all text-left ${
                          payoutMethodId === method._id
                            ? 'border-cyan-500 bg-cyan-500/10'
                            : 'border-slate-700 bg-slate-800 hover:border-slate-600'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className={`p-2 rounded-lg ${
                            method.type === 'bank' 
                              ? 'bg-blue-500/20 text-blue-400' 
                              : 'bg-purple-500/20 text-purple-400'
                          }`}>
                            {method.type === 'bank' ? (
                              <Building2 className="w-5 h-5" />
                            ) : (
                              <CreditCard className="w-5 h-5" />
                            )}
                          </div>
                          <div className="flex-1">
                            {method.type === 'bank' ? (
                              <>
                                <p className="text-white font-medium text-sm">
                                  {method.bankDetails?.bankName}
                                </p>
                                <p className="text-slate-400 text-xs">
                                  ••••{method.bankDetails?.accountNumber?.slice(-4)}
                                </p>
                              </>
                            ) : (
                              <>
                                <p className="text-white font-medium text-sm">UPI</p>
                                <p className="text-slate-400 text-xs">
                                  {method.upiDetails?.upiId}
                                </p>
                              </>
                            )}
                          </div>
                          {payoutMethodId === method._id && (
                            <div className="w-5 h-5 bg-cyan-500 rounded-full flex items-center justify-center">
                              <div className="w-2 h-2 bg-white rounded-full"></div>
                            </div>
                          )}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Selected Method Details */}
                {selectedMethod && (
                  <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700">
                    <p className="text-xs text-slate-400 uppercase tracking-wider mb-2">Payment will be sent to:</p>
                    {selectedMethod.type === 'bank' ? (
                      <div className="space-y-1">
                        <p className="text-white font-semibold">{selectedMethod.bankDetails?.accountName}</p>
                        <p className="text-slate-400 text-sm">{selectedMethod.bankDetails?.bankName}</p>
                        <p className="text-slate-400 text-sm font-mono">
                          A/C: {selectedMethod.bankDetails?.accountNumber}
                        </p>
                        <p className="text-slate-400 text-sm font-mono">
                          IFSC: {selectedMethod.bankDetails?.ifscCode}
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-1">
                        <p className="text-white font-semibold">{selectedMethod.upiDetails?.name}</p>
                        <p className="text-slate-400 text-sm font-mono">{selectedMethod.upiDetails?.upiId}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Submit Button */}
                <Button 
                  type="submit" 
                  disabled={loading || !amount || !payoutMethodId} 
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 h-12 text-base font-semibold rounded-xl touch-target disabled:opacity-50"
                >
                  {loading ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Processing...
                    </>
                  ) : (
                    <>
                      <ArrowUpRight className="w-5 h-5 mr-2" />
                      Request Withdrawal
                    </>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Info */}
          <Card className="bg-slate-900/50 border-slate-800">
            <CardHeader className="pb-2">
              <CardTitle className="text-white text-lg flex items-center gap-2">
                <Info className="w-5 h-5 text-cyan-400" />
                How it works
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {[
                  { step: 1, title: 'Enter Amount', desc: 'Enter INR amount you want to withdraw' },
                  { step: 2, title: 'Select Method', desc: 'Choose your bank account or UPI' },
                  { step: 3, title: 'Amount Locked', desc: 'Amount moves to locked balance' },
                  { step: 4, title: 'Receive INR', desc: 'After approval, INR sent to your account' },
                ].map((item) => (
                  <div key={item.step} className="flex gap-3">
                    <div className="bg-gradient-to-r from-cyan-500/20 to-blue-500/20 text-cyan-400 w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold text-sm">
                      {item.step}
                    </div>
                    <div>
                      <h3 className="font-semibold text-white text-sm">{item.title}</h3>
                      <p className="text-slate-400 text-xs">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </>
      )}

      {/* Processing Time Notice */}
      <div className="flex items-start gap-3 p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
        <AlertCircle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
        <div>
          <p className="text-blue-400 font-medium text-sm">Processing Time</p>
          <p className="text-blue-400/70 text-xs mt-1">
            Withdrawals are processed within 24 hours. Bank transfers may take additional 1-2 business days.
          </p>
        </div>
      </div>
    </div>
  );
}
