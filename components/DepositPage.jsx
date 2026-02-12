'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Copy, Check, ArrowDownRight, Info, AlertCircle, Loader2, CheckCircle, Ban } from 'lucide-react';
import { toast } from 'sonner';
import { QRCodeSVG } from 'qrcode.react';

export default function DepositPage({ onSuccess }) {
  const [amount, setAmount] = useState('');
  const [network, setNetwork] = useState('');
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
        
        // Auto-select first enabled network
        const wallets = data.settings?.wallets;
        if (wallets) {
          if (wallets.TRC20?.enabled && wallets.TRC20?.address) {
            setNetwork('TRC20');
          } else if (wallets.BEP20?.enabled && wallets.BEP20?.address) {
            setNetwork('BEP20');
          }
        }
      }
    } catch (error) {
      toast.error('Failed to load settings');
    } finally {
      setSettingsLoading(false);
    }
  };

  // Check enabled networks
  const wallets = settings?.wallets || {};
  const isTrc20Active = wallets.TRC20?.enabled && wallets.TRC20?.address;
  const isBep20Active = wallets.BEP20?.enabled && wallets.BEP20?.address;
  const anyNetworkEnabled = isTrc20Active || isBep20Active;
  
  // Get wallet address for selected network
  const walletAddress = network ? (wallets[network]?.address || settings?.walletAddresses?.[network] || '') : '';
  const usdtRate = settings?.usdtBuyRate || 0;
  
  // Fee calculation
  const feeConfig = settings?.depositFee || { enabled: true, threshold: 500, feeAmount: 1.5, minDeposit: 2 };
  const amountNum = parseFloat(amount) || 0;
  const transactionFee = feeConfig.enabled && amountNum > 0 && amountNum < feeConfig.threshold ? feeConfig.feeAmount : 0;
  const netUsdt = Math.max(0, amountNum - transactionFee);
  const estimatedINR = (netUsdt * usdtRate).toFixed(2);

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
          originalUsdtAmount: data.transaction?.originalUsdtAmount || amount,
          transactionFeeUsdt: data.transaction?.transactionFeeUsdt || transactionFee,
          netUsdtAmount: data.transaction?.netUsdtAmount || netUsdt,
          inrAmount: data.transaction?.inrAmount || estimatedINR,
          rate: data.transaction?.conversionRate || usdtRate,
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

  // Deposits Unavailable State
  if (!anyNetworkEnabled) {
    return (
      <div className="space-y-4 md:space-y-6">
        <Card className="bg-red-500/10 border-red-500/30">
          <CardContent className="py-12">
            <div className="flex flex-col items-center text-center">
              <div className="p-4 bg-red-500/20 rounded-full mb-4">
                <Ban className="w-12 h-12 text-red-400" />
              </div>
              <h2 className="text-2xl font-bold text-white mb-2">Deposits Temporarily Unavailable</h2>
              <p className="text-red-400/70 text-sm max-w-md">
                All deposit networks are currently disabled by the administrator. 
                Please check back later or contact support for assistance.
              </p>
            </div>
          </CardContent>
        </Card>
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
                
                {/* Fee Breakdown */}
                <div className="bg-slate-900/50 rounded-xl p-4 text-left space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-400 text-sm">Deposit Amount</span>
                    <span className="text-white font-semibold">{submittedData.originalUsdtAmount} USDT</span>
                  </div>
                  {submittedData.transactionFeeUsdt > 0 && (
                    <div className="flex justify-between text-red-400">
                      <span className="text-sm">Transaction Fee</span>
                      <span className="font-semibold">-{submittedData.transactionFeeUsdt} USDT</span>
                    </div>
                  )}
                  <div className="flex justify-between border-t border-slate-700 pt-2">
                    <span className="text-slate-400 text-sm">Net USDT</span>
                    <span className="text-cyan-400 font-bold">{submittedData.netUsdtAmount} USDT</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400 text-sm">Rate</span>
                    <span className="text-white">₹{submittedData.rate}/USDT</span>
                  </div>
                </div>
                
                <div className="bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/30 rounded-xl p-4 text-left">
                  <p className="text-xs text-slate-400 mb-1">INR to be Credited</p>
                  <p className="text-green-400 font-bold text-2xl">₹{parseFloat(submittedData.inrAmount).toLocaleString('en-IN', { minimumFractionDigits: 2 })}</p>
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

      {/* Fee Notice */}
      {feeConfig.enabled && (
        <div className="flex items-start gap-3 p-4 bg-blue-500/10 border border-blue-500/30 rounded-xl">
          <Info className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-blue-400 font-medium text-sm">Transaction Fee</p>
            <p className="text-blue-400/70 text-xs mt-1">
              {feeConfig.feeAmount} USDT fee applicable for deposits below {feeConfig.threshold} USDT. 
              Minimum deposit: {feeConfig.minDeposit} USDT
            </p>
          </div>
        </div>
      )}

      {/* Rate & Fee Calculator Card */}
      <Card className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-cyan-500/30">
        <CardContent className="py-4">
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-cyan-500/20 rounded-xl">
                <ArrowDownRight className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <p className="text-xs text-slate-400">Current Rate</p>
                <p className="text-lg font-bold text-white">₹{usdtRate} / USDT</p>
              </div>
            </div>
          </div>
          
          {/* Fee Breakdown */}
          {amountNum > 0 && (
            <div className="bg-slate-900/50 rounded-lg p-3 space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-400">Deposit Amount</span>
                <span className="text-white">{amountNum} USDT</span>
              </div>
              {transactionFee > 0 && (
                <div className="flex justify-between text-red-400">
                  <span>Fee (below {feeConfig.threshold} USDT)</span>
                  <span>-{transactionFee} USDT</span>
                </div>
              )}
              <div className="flex justify-between border-t border-slate-700 pt-2">
                <span className="text-slate-400">Net USDT</span>
                <span className="text-cyan-400 font-semibold">{netUsdt.toFixed(2)} USDT</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400">You'll receive</span>
                <span className="text-green-400 font-bold text-lg">≈ ₹{estimatedINR}</span>
              </div>
            </div>
          )}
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
                min={feeConfig.minDeposit}
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                required
                placeholder={`Min ${feeConfig.minDeposit} USDT`}
                className="bg-slate-800 border-slate-700 text-white h-12 text-base rounded-xl"
              />
              {amountNum > 0 && amountNum < feeConfig.minDeposit && (
                <p className="text-xs text-red-400 mt-1">Minimum deposit is {feeConfig.minDeposit} USDT</p>
              )}
            </div>

            {/* Network Selection - Only show enabled networks */}
            <div>
              <Label className="text-slate-300 text-sm">Network</Label>
              <div className="grid grid-cols-2 gap-3 mt-1">
                {isTrc20Active && (
                  <button
                    type="button"
                    onClick={() => setNetwork('TRC20')}
                    className={`p-3 rounded-xl border-2 transition-all touch-target ${
                      network === 'TRC20'
                        ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                        : 'border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-2 h-2 bg-red-500 rounded-full"></div>
                      <p className="font-semibold">TRC20</p>
                    </div>
                    <p className="text-xs opacity-70 mt-1">Tron Network</p>
                  </button>
                )}
                {isBep20Active && (
                  <button
                    type="button"
                    onClick={() => setNetwork('BEP20')}
                    className={`p-3 rounded-xl border-2 transition-all touch-target ${
                      network === 'BEP20'
                        ? 'border-cyan-500 bg-cyan-500/10 text-cyan-400'
                        : 'border-slate-700 bg-slate-800 text-slate-400 hover:border-slate-600'
                    }`}
                  >
                    <div className="flex items-center justify-center gap-2">
                      <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                      <p className="font-semibold">BEP20</p>
                    </div>
                    <p className="text-xs opacity-70 mt-1">BNB Chain</p>
                  </button>
                )}
              </div>
            </div>

            {/* Wallet Address with QR Code */}
            {network && walletAddress && (
              <div className="p-4 bg-slate-800/50 rounded-xl border border-slate-700">
                {/* Network Badge */}
                <div className="flex items-center justify-between mb-4">
                  <p className="text-sm text-slate-400">Send USDT to:</p>
                  <span className={`text-xs px-2 py-1 rounded-lg flex items-center gap-1.5 ${
                    network === 'TRC20' 
                      ? 'bg-red-500/20 text-red-400' 
                      : 'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    <div className={`w-1.5 h-1.5 rounded-full ${network === 'TRC20' ? 'bg-red-500' : 'bg-yellow-500'}`}></div>
                    {network} ({network === 'TRC20' ? 'TRON' : 'BSC'})
                  </span>
                </div>
                
                {/* QR Code */}
                <div className="flex justify-center mb-4">
                  <div className="p-3 bg-white rounded-xl">
                    <QRCodeSVG 
                      value={walletAddress} 
                      size={140}
                      level="H"
                      includeMargin={false}
                    />
                  </div>
                </div>
                
                {/* Verification Label */}
                <div className="text-center mb-3">
                  <p className="text-xs text-yellow-400 font-medium">
                    ⚠️ Only send USDT to this exact address
                  </p>
                </div>
                
                {/* Address with Copy */}
                <div className="flex items-center gap-2">
                  <p className="flex-1 text-white font-mono text-xs break-all bg-slate-900/50 p-3 rounded-lg">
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
            )}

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
              disabled={loading || !amount || amountNum < feeConfig.minDeposit || !transactionHash || !network || !walletAddress} 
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
