'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Copy } from 'lucide-react';
import { toast } from 'sonner';

export default function DepositPage() {
  const [amount, setAmount] = useState('');
  const [network, setNetwork] = useState('TRC20');
  const [transactionHash, setTransactionHash] = useState('');
  const [screenshot, setScreenshot] = useState(null);
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(false);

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
    }
  };

  const walletAddress = settings?.walletAddresses?.[network] || 'Not configured';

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
        toast.success('Deposit request submitted successfully!');
        setAmount('');
        setTransactionHash('');
        setScreenshot(null);
        const fileInput = document.getElementById('screenshot');
        if (fileInput) fileInput.value = '';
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
    toast.success('Wallet address copied!');
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-white">Deposit USDT</h1>
        <p className="text-slate-400 mt-1">Add funds to your wallet</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-6">
        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Deposit Details</CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label className="text-slate-300">Amount (USDT)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>

              <div>
                <Label className="text-slate-300">Network</Label>
                <Select value={network} onValueChange={setNetwork}>
                  <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem value="TRC20">TRC20</SelectItem>
                    <SelectItem value="BEP20">BEP20</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="p-4 bg-slate-800/50 rounded-lg border border-slate-700">
                <p className="text-sm text-slate-400 mb-2">Send to:</p>
                <div className="flex items-center justify-between gap-2">
                  <p className="text-white font-mono text-sm break-all">{walletAddress}</p>
                  <Button type="button" size="sm" variant="ghost" onClick={copyAddress}>
                    <Copy className="w-4 h-4" />
                  </Button>
                </div>
              </div>

              <div>
                <Label className="text-slate-300">Transaction Hash</Label>
                <Input
                  type="text"
                  value={transactionHash}
                  onChange={(e) => setTransactionHash(e.target.value)}
                  required
                  className="bg-slate-800 border-slate-700 text-white font-mono"
                />
              </div>

              <div>
                <Label className="text-slate-300">Screenshot (Optional)</Label>
                <Input
                  id="screenshot"
                  type="file"
                  accept="image/*"
                  onChange={(e) => setScreenshot(e.target.files[0])}
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>

              <Button type="submit" disabled={loading} className="w-full bg-cyan-500">
                {loading ? 'Submitting...' : 'Submit Deposit'}
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card className="bg-slate-900/50 border-slate-800">
          <CardHeader>
            <CardTitle className="text-white">Instructions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm text-slate-300">
            <div className="flex gap-3">
              <div className="bg-cyan-500/10 text-cyan-400 w-8 h-8 rounded-full flex items-center justify-center shrink-0">1</div>
              <div>
                <h3 className="font-semibold text-white">Select Network</h3>
                <p className="text-slate-400">Choose TRC20 or BEP20</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="bg-cyan-500/10 text-cyan-400 w-8 h-8 rounded-full flex items-center justify-center shrink-0">2</div>
              <div>
                <h3 className="font-semibold text-white">Send USDT</h3>
                <p className="text-slate-400">Send to the wallet address shown</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="bg-cyan-500/10 text-cyan-400 w-8 h-8 rounded-full flex items-center justify-center shrink-0">3</div>
              <div>
                <h3 className="font-semibold text-white">Submit Hash</h3>
                <p className="text-slate-400">Paste transaction hash here</p>
              </div>
            </div>
            <div className="flex gap-3">
              <div className="bg-cyan-500/10 text-cyan-400 w-8 h-8 rounded-full flex items-center justify-center shrink-0">4</div>
              <div>
                <h3 className="font-semibold text-white">Wait for Approval</h3>
                <p className="text-slate-400">Admin will verify and credit your wallet</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
