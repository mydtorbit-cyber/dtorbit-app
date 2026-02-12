'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { AlertCircle } from 'lucide-react';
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

      // Fetch wallet
      const walletRes = await fetch('/api/wallet', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      if (walletRes.ok) {
        const data = await walletRes.json();
        setWallet(data.wallet);
      }

      // Fetch payout methods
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

      // Fetch settings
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
        toast.success('Withdrawal request submitted successfully!');
        setAmount('');
        fetchData(); // Refresh wallet balance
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
        <p className="text-slate-400 mt-1">Request withdrawal from your available balance</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        {/* Withdrawal Form */}
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Withdrawal Details</CardTitle>
            <CardDescription className="text-slate-400">Enter amount and select payout method</CardDescription>
          </CardHeader>
          <CardContent>
            {/* Available Balance */}
            <div className="mb-6 p-4 bg-gradient-to-br from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-lg">
              <p className="text-sm text-slate-400">Available Balance</p>
              <p className="text-3xl font-bold text-white mt-1">{wallet?.availableBalance || '0'} USDT</p>
            </div>

            {payoutMethods.length === 0 ? (
              <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg">
                <p className="text-yellow-400 text-sm">Please add a payout method before making a withdrawal.</p>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                {/* Amount */}
                <div>
                  <Label className="text-slate-300">Withdrawal Amount *</Label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="Enter amount"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    required
                    max={wallet?.availableBalance || 0}
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                  {settings && (
                    <p className="text-xs text-slate-500 mt-1">
                      Min: {settings.minWithdrawal} USDT • Max: {settings.maxWithdrawal} USDT
                    </p>
                  )}
                </div>

                {/* Payout Method Selection */}
                <div>
                  <Label className="text-slate-300">Payout Method *</Label>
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

                {/* Selected Method Details */}
                {selectedMethod && (
                  <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                    <p className="text-sm text-slate-400 mb-2">Selected Payout Method:</p>
                    {selectedMethod.type === 'bank' ? (
                      <div className="space-y-1 text-sm text-white">
                        <p><strong>Bank:</strong> {selectedMethod.bankDetails.bankName}</p>
                        <p><strong>Account:</strong> {selectedMethod.bankDetails.accountNumber}</p>
                        <p><strong>Name:</strong> {selectedMethod.bankDetails.accountName}</p>
                        <p><strong>IFSC:</strong> {selectedMethod.bankDetails.ifscCode}</p>
                      </div>
                    ) : (
                      <div className="space-y-1 text-sm text-white">
                        <p><strong>UPI ID:</strong> {selectedMethod.upiDetails.upiId}</p>
                        <p><strong>Name:</strong> {selectedMethod.upiDetails.name}</p>
                      </div>
                    )}
                  </div>
                )}

                {/* Submit Button */}
                <Button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600"
                >
                  {loading ? 'Submitting...' : 'Submit Withdrawal Request'}
                </Button>
              </form>
            )}
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Withdrawal Process</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-slate-300">
            <div className="flex gap-3">
              <div className="bg-cyan-500/10 text-cyan-400 w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold">
                1
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">Enter Amount</h3>
                <p className="text-slate-400">Enter the USDT amount you want to withdraw from your available balance.</p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="bg-cyan-500/10 text-cyan-400 w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold">
                2
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">Select Payout Method</h3>
                <p className="text-slate-400">Choose the bank account or UPI ID where you want to receive INR payment.</p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="bg-cyan-500/10 text-cyan-400 w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold">
                3
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">Amount Gets Locked</h3>
                <p className="text-slate-400">The withdrawal amount will be moved from available to locked balance until admin approval.</p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="bg-cyan-500/10 text-cyan-400 w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold">
                4
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">Admin Approval</h3>
                <p className="text-slate-400">Admin will review and process your withdrawal request. INR will be sent to your selected payout method.</p>
              </div>
            </div>

            <div className="flex gap-3">
              <div className="bg-cyan-500/10 text-cyan-400 w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold">
                5
              </div>
              <div>
                <h3 className="font-semibold text-white mb-1">Receive Payment</h3>
                <p className="text-slate-400">Once approved, the locked amount will be deducted and INR will be sent to your account.</p>
              </div>
            </div>

            <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg mt-4">
              <div className="flex gap-2">
                <AlertCircle className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <p className="text-blue-400 text-sm font-semibold mb-1">Important Notes:</p>
                  <ul className="text-blue-400 text-xs space-y-1 list-disc list-inside">
                    <li>Minimum withdrawal: {settings?.minWithdrawal || 10} USDT</li>
                    <li>Maximum withdrawal: {settings?.maxWithdrawal || 10000} USDT</li>
                    <li>Processing time: 24-48 hours</li>
                    <li>Ensure payout details are correct</li>
                  </ul>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}