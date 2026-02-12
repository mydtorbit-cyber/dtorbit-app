'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from 'sonner';

export default function WithdrawPage() {
  const [amount, setAmount] = useState('');
  const [payoutMethodId, setPayoutMethodId] = useState('');
  const [payoutMethods, setPayoutMethods] = useState([]);
  const [wallet, setWallet] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);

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
        setPayoutMethods(data.payoutMethods);
        if (data.payoutMethods.length > 0) {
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
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (payoutMethods.length === 0) {
      toast.error('Please add a payout method first');
      return;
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
          amount: parseFloat(amount),
          payoutMethodId
        })
      });

      const data = await response.json();

      if (response.ok) {
        toast.success('Withdrawal request submitted!');
        setAmount('');
        fetchData();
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

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Withdraw USDT</h1>
        <p className="text-slate-400 mt-1">Request withdrawal from your balance</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Withdrawal Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-lg">
              <p className="text-sm text-slate-400">Available Balance</p>
              <p className="text-3xl font-bold text-white mt-1">{wallet?.availableBalance || '0'} USDT</p>
            </div>

            {payoutMethods.length === 0 ? (
              <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                <p className="text-yellow-400 text-sm">Please add a payout method first</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label className="text-slate-300">Amount (USDT)</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                    max={wallet?.availableBalance || 0}
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                  {settings && (
                    <p className="text-xs text-slate-500 mt-1">
                      Min: {settings.minWithdrawal} • Max: {settings.maxWithdrawal} USDT
                    </p>
                  )}
                </div>

                <div>
                  <Label className="text-slate-300">Payout Method</Label>
                  <Select value={payoutMethodId} onValueChange={setPayoutMethodId}>
                    <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-800 border-slate-700">
                      {payoutMethods.map((method) => (
                        <SelectItem key={method._id} value={method._id}>
                          {method.type === 'bank' 
                            ? `${method.bankDetails.bankName} - ${method.bankDetails.accountNumber.slice(-4)}`
                            : `UPI - ${method.upiDetails.upiId}`
                          }
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedMethod && (
                  <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                    <p className="text-sm text-slate-400 mb-2">Selected Method:</p>
                    {selectedMethod.type === 'bank' ? (
                      <div className="space-y-1 text-sm text-white">
                        <p>Bank: {selectedMethod.bankDetails.bankName}</p>
                        <p>Account: {selectedMethod.bankDetails.accountNumber}</p>
                        <p>Name: {selectedMethod.bankDetails.accountName}</p>
                      </div>
                    ) : (
                      <div className="space-y-1 text-sm text-white">
                        <p>UPI: {selectedMethod.upiDetails.upiId}</p>
                        <p>Name: {selectedMethod.upiDetails.name}</p>
                      </div>
                    )}
                  </div>
                )}

                <Button type="submit" disabled={loading} className="w-full bg-cyan-500">
                  {loading ? 'Submitting...' : 'Submit Withdrawal'}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Process</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-300">
            <div className="flex gap-3">
              <div className="bg-cyan-500/10 text-cyan-400 w-8 h-8 rounded-full flex items-center justify-center shrink-0">1</div>
              <div>
                <h3 className="font-semibold text-white">Enter Amount</h3>
                <p className="text-slate-400">Enter USDT amount to withdraw</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="bg-cyan-500/10 text-cyan-400 w-8 h-8 rounded-full flex items-center justify-center shrink-0">2</div>
              <div>
                <h3 className="font-semibold text-white">Select Method</h3>
                <p className="text-slate-400">Choose bank or UPI</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="bg-cyan-500/10 text-cyan-400 w-8 h-8 rounded-full flex items-center justify-center shrink-0">3</div>
              <div>
                <h3 className="font-semibold text-white">Amount Locked</h3>
                <p className="text-slate-400">Moved to locked balance</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="bg-cyan-500/10 text-cyan-400 w-8 h-8 rounded-full flex items-center justify-center shrink-0">4</div>
              <div>
                <h3 className="font-semibold text-white">Admin Approval</h3>
                <p className="text-slate-400">INR sent to your account</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
