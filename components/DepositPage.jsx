'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Copy, Check, ArrowDownRight, Info, AlertCircle, Loader2, CheckCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function DepositPage({ onSuccess }) {
  const [amount, setAmount] = useState('');
  const [network, setNetwork] = useState('TRC20');
  const [transactionHash, setTransactionHash] = useState('');
  const [screenshot, setScreenshot] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [settingsLoading, setSettingsLoading] = useState(true);
  const [submitted, setSubmitted] = useState(false);
  const [submittedData, setSubmittedData] = useState(null);

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/settings');
      if (response.ok) {
        const data = await response.json();
        setSettings(data.settings);
      }
    } catch (error) {
      toast.error('Failed to load settings');
    } finally {
      setSettingsLoading(false);
    }
  };

  const walletAddress = settings?.walletAddresses?.[network] || 'Not configured';
  const usdtRate = settings?.usdtBuyRate || 0;
  const estimatedINR = amount ? (parseFloat(amount) * usdtRate).toFixed(2) : '0.00';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('amount', amount);
      formData.append('network', network);
      formData.append('transactionHash', transactionHash);
      if (screenshot) {
        formData.append('screenshot', screenshot);
      }

      const token = localStorage.getItem('token');
      const response = await fetch('/api/deposit', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (response.ok) {
        setSubmitted(true);
        setSubmittedData({
          transactionId: data.transaction?.transactionId,
          usdtAmount: amount,
          inrAmount: estimatedINR,
          rate: usdtRate,
          network: network
        });
        toast.success('Deposit request submitted successfully!');
      } else {
        toast.error(data.error || 'Failed to submit deposit');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  const copyAddress = () => {
    navigator.clipboard.writeText(walletAddress);
    setCopied(true);
    toast.success('Wallet address copied!');
    setTimeout(() => setCopied(false), 2000);
  };

  const resetForm = () => {
    setSubmitted(false);
    setSubmittedData(null);
    setAmount('');
    setTransactionHash('');
    setScreenshot(null);
    const fileInput = document.getElementById('screenshot');
    if (fileInput) fileInput.value = '';
  };

  if (settingsLoading) {
    return (
      <div className="space-y-4">
        <div className="h-40 skeleton rounded-xl"></div>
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
              <h2 className="text-2xl font-bold text-white mb-2">Deposit Submitted!</h2>
              <p className="text-green-400/70 text-sm mb-6">
                Your deposit request has been submitted and is pending admin approval.
              </p>
              
              <div className="w-full max-w-sm space-y-3">
                <div className="bg-slate-900/50 rounded-xl p-4 text-left">
                  <p className="text-xs text-slate-400 mb-1">Transaction ID</p>
                  <p className="text-white font-mono text-sm">{submittedData.transactionId}</p>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-slate-900/50 rounded-xl p-4 text-left">
                    <p className="text-xs text-slate-400 mb-1">USDT Amount</p>
                    <p className="text-white font-bold">{submittedData.usdtAmount} USDT</p>
                  </div>
                  <div className="bg-slate-900/50 rounded-xl p-4 text-left">
                    <p className="text-xs text-slate-400 mb-1">Rate</p>
                    <p className="text-white font-bold">₹{submittedData.rate}</p>
                  </div>
                </div>
                <div className="bg-slate-900/50 rounded-xl p-4 text-left">
                  <p className="text-xs text-slate-400 mb-1">Expected INR Credit</p>
                  <p className="text-green-400 font-bold text-xl">₹{submittedData.inrAmount}</p>
                </div>
                <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4">
                  <p className="text-yellow-400 text-sm">
                    ⏳ Status: <span className="font-bold">PENDING</span>
                  </p>
                  <p className="text-yellow-400/70 text-xs mt-1">
                    Admin will verify and credit your wallet within 24 hours.
                  </p>
                </div>
              </div>

              <div className="flex gap-3 mt-6">
                <Button
                  onClick={resetForm}
                  variant="outline"
                  className="border-slate-700 text-slate-300"
                >
                  New Deposit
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
        <h1 className="text-3xl font-bold text-white">Deposit USDT</h1>
        <p className="text-slate-400 mt-1">Add funds to your wallet</p>
      </div>

      {/* Rate Info Card */}
      <Card className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-cyan-500/30">
        <CardContent className="py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-cyan-500/20 rounded-xl">
                <ArrowDownRight className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <p className="text-xs text-slate-400">Current Rate</p>
                <p className="text-lg font-bold text-white">₹{usdtRate} / USDT</p>
              </div>
            </div>
            {amount && (
              <div className="text-right">
                <p className="text-xs text-slate-400">You'll receive</p>
                <p className="text-lg font-bold text-green-400">≈ ₹{estimatedINR}</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Main Form */}
      <Card className="bg-slate-900/50 border-slate-800">
        <CardHeader className="pb-2">
          <CardTitle className="text-white text-lg">Deposit Details</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Amount */}
            <div>
              <Label className="text-slate-300 text-sm">Amount (USDT)</Label>
              <Input
                type="number"
                step="0.01"
                min="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                placeholder="Enter USDT amount"
                className="bg-slate-800 border-slate-700 text-white h-12 text-base rounded-xl"
              />
            </div>

            {/* Network Selection */}
            <div>
              <Label className="text-slate-300 text-sm">Network</Label>
              <div className="grid grid-cols-2 gap-3 mt-1">
                {['TRC20', 'BEP20'].map((net) => (
                  <button
                    key={net}
                    type="button"
                    onClick={() => setNetwork(net)}
                    className={`p-3 rounded-xl border-2 transition-all touch-target ${
                      network === net
                        ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                        : 'border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <p className="font-semibold">{net}</p>
                    <p className="text-xs opacity-70">
                      {net === 'TRC20' ? 'Tron Network' : 'BNB Chain'}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Wallet Address */}
            <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700">
              <div className="flex items-center justify-between mb-2">
                <p className="text-sm text-slate-400">Send USDT to:</p>
                <span className="text-xs bg-cyan-500/20 text-cyan-400 px-2 py-1 rounded-lg">
                  {network}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <p className="flex-1 text-white font-mono text-sm break-all bg-slate-900/50 p-3 rounded-lg">
                  {walletAddress}
                </p>
                <Button 
                  type="button" 
                  size="sm" 
                  variant="ghost" 
                  onClick={copyAddress}
                  className="shrink-0 h-10 w-10 p-0 hover:bg-cyan-500/20"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-green-400" />
                  ) : (
                    <Copy className="w-4 h-4 text-cyan-400" />
                  )}
                </Button>
              </div>
            </div>

            {/* Transaction Hash */}
            <div>
              <Label className="text-slate-300 text-sm">Transaction Hash *</Label>
              <Input
                type="text"
                value={transactionHash}
                onChange={(e) => setTransactionHash(e.target.value)}
                required
                placeholder="Paste your transaction hash"
                className="bg-slate-800 border-slate-700 text-white h-12 text-base rounded-xl font-mono"
              />
            </div>

            {/* Screenshot */}
            <div>
              <Label className="text-slate-300 text-sm">Screenshot (Optional)</Label>
              <Input
                id="screenshot"
                type="file"
                accept="image/*"
                onChange={(e) => setScreenshot(e.target.files[0])}
                className="bg-slate-800 border-slate-700 text-white h-12 rounded-xl file:bg-slate-700 file:text-white file:border-0 file:rounded-lg file:mr-3"
              />
              {screenshot && (
                <p className="text-xs text-green-400 mt-1">✓ {screenshot.name}</p>
              )}
            </div>

            {/* Submit Button */}
            <Button 
              type="submit" 
              disabled={loading || !amount || !transactionHash} 
              className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 h-12 text-base font-semibold rounded-xl touch-target disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                'Submit Deposit Request'
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Instructions */}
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
              { step: 1, title: 'Select Network', desc: 'Choose TRC20 or BEP20 based on your wallet' },
              { step: 2, title: 'Send USDT', desc: 'Transfer USDT to the address shown above' },
              { step: 3, title: 'Submit Hash', desc: 'Paste your transaction hash for verification' },
              { step: 4, title: 'Get INR Credit', desc: 'After approval, INR will be credited to your wallet' },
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

      {/* Warning */}
      <div className="flex items-start gap-3 p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl">
        <AlertCircle className="w-5 h-5 text-yellow-400 shrink-0 mt-0.5" />
        <div>
          <p className="text-yellow-400 font-medium text-sm">Important</p>
          <p className="text-yellow-400/70 text-xs mt-1">
            Only send USDT on the selected network. Sending other tokens or using wrong network may result in permanent loss.
          </p>
        </div>
      </div>
    </div>
  );
}
