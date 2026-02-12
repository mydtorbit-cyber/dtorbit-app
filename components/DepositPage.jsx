'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Copy, Upload } from 'lucide-react';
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
        // Reset file input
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
    <div className=\"space-y-6\">
      <div>
        <h1 className=\"text-3xl font-bold text-white\">Deposit USDT</h1>
        <p className=\"text-slate-400 mt-1\">Add funds to your wallet by depositing USDT</p>
      </div>

      <div className=\"grid lg:grid-cols-2 gap-6\">
        {/* Deposit Form */}
        <Card className=\"bg-slate-900/50 border-slate-800\">
          <CardHeader>
            <CardTitle className=\"text-white\">Deposit Details</CardTitle>
            <CardDescription className=\"text-slate-400\">Fill in the details to deposit USDT</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className=\"space-y-4\">
              {/* Amount */}
              <div>
                <Label className=\"text-slate-300\">USDT Amount *</Label>
                <Input
                  type=\"number\"
                  step=\"0.01\"
                  placeholder=\"Enter amount\"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  className=\"bg-slate-800 border-slate-700 text-white\"
                />
              </div>

              {/* Network */}
              <div>
                <Label className=\"text-slate-300\">Network *</Label>
                <Select value={network} onValueChange={setNetwork}>
                  <SelectTrigger className=\"bg-slate-800 border-slate-700 text-white\">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className=\"bg-slate-800 border-slate-700\">
                    <SelectItem value=\"TRC20\">TRC20 (Tron)</SelectItem>
                    <SelectItem value=\"BEP20\">BEP20 (BSC)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Wallet Address Display */}
              <div className=\"p-4 bg-slate-800/50 rounded-lg border border-slate-700\">
                <p className=\"text-sm text-slate-400 mb-2\">Send USDT to this address:</p>
                <div className=\"flex items-center justify-between gap-2\">
                  <p className=\"text-white font-mono text-sm break-all flex-1\">{walletAddress}</p>
                  <Button
                    type=\"button\"
                    size=\"sm\"
                    variant=\"ghost\"
                    onClick={copyAddress}
                    className=\"shrink-0\"
                  >
                    <Copy className=\"w-4 h-4\" />
                  </Button>
                </div>
              </div>

              {/* Transaction Hash */}
              <div>
                <Label className=\"text-slate-300\">Transaction Hash *</Label>
                <Input
                  type=\"text\"
                  placeholder=\"Paste your transaction hash\"
                  value={transactionHash}
                  onChange={(e) => setTransactionHash(e.target.value)}
                  required
                  className=\"bg-slate-800 border-slate-700 text-white font-mono text-sm\"
                />
              </div>

              {/* Screenshot Upload */}
              <div>
                <Label className=\"text-slate-300\">Transaction Screenshot (Optional)</Label>
                <Input
                  id=\"screenshot\"
                  type=\"file\"
                  accept=\"image/*\"
                  onChange={(e) => setScreenshot(e.target.files[0])}
                  className=\"bg-slate-800 border-slate-700 text-white\"
                />
                <p className=\"text-xs text-slate-500 mt-1\">Recommended for faster verification</p>
              </div>

              {/* Submit Button */}
              <Button
                type=\"submit\"
                disabled={loading}
                className=\"w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600\"
              >
                {loading ? 'Submitting...' : 'Submit Deposit Request'}
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Instructions */}
        <Card className=\"bg-slate-900/50 border-slate-800\">
          <CardHeader>
            <CardTitle className=\"text-white\">Deposit Instructions</CardTitle>
          </CardHeader>
          <CardContent className=\"space-y-4 text-sm text-slate-300\">
            <div className=\"flex gap-3\">
              <div className=\"bg-cyan-500/10 text-cyan-400 w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold\">
                1
              </div>
              <div>
                <h3 className=\"font-semibold text-white mb-1\">Select Network</h3>
                <p className=\"text-slate-400\">Choose between TRC20 (Tron) or BEP20 (BSC) network. Make sure to send USDT on the correct network.</p>
              </div>
            </div>

            <div className=\"flex gap-3\">
              <div className=\"bg-cyan-500/10 text-cyan-400 w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold\">
                2
              </div>
              <div>
                <h3 className=\"font-semibold text-white mb-1\">Send USDT</h3>
                <p className=\"text-slate-400\">Send the exact USDT amount to the wallet address shown above. Double check the address before sending.</p>
              </div>
            </div>

            <div className=\"flex gap-3\">
              <div className=\"bg-cyan-500/10 text-cyan-400 w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold\">
                3
              </div>
              <div>
                <h3 className=\"font-semibold text-white mb-1\">Submit Transaction</h3>
                <p className=\"text-slate-400\">Copy the transaction hash from your wallet and paste it here. Upload a screenshot for faster verification.</p>
              </div>
            </div>

            <div className=\"flex gap-3\">
              <div className=\"bg-cyan-500/10 text-cyan-400 w-8 h-8 rounded-full flex items-center justify-center shrink-0 font-bold\">
                4
              </div>
              <div>
                <h3 className=\"font-semibold text-white mb-1\">Wait for Approval</h3>
                <p className=\"text-slate-400\">Admin will verify your transaction on the blockchain. Once approved, USDT will be credited to your wallet balance.</p>
              </div>
            </div>

            <div className=\"p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-lg mt-4\">
              <p className=\"text-yellow-400 text-sm\">
                <strong>Important:</strong> Only send USDT tokens. Sending other tokens or using wrong network may result in permanent loss of funds.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
