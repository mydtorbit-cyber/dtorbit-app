'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Copy } from 'lucide-react';

export default function PlaceOrderDialog({ settings, onClose, onSuccess }) {
  const [usdtAmount, setUsdtAmount] = useState('');
  const [network, setNetwork] = useState('TRC20');
  const [transactionHash, setTransactionHash] = useState('');
  const [screenshot, setScreenshot] = useState(null);
  const [accountName, setAccountName] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [ifscCode, setIfscCode] = useState('');
  const [bankName, setBankName] = useState('');
  const [upiId, setUpiId] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('bank');
  const [loading, setLoading] = useState(false);

  const inrAmount = usdtAmount ? (parseFloat(usdtAmount) * settings?.usdtBuyRate).toFixed(2) : '0';
  const walletAddress = settings?.walletAddresses?.[network] || 'Not configured';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const formData = new FormData();
      formData.append('usdtAmount', usdtAmount);
      formData.append('network', network);
      formData.append('transactionHash', transactionHash);
      
      if (paymentMethod === 'bank') {
        formData.append('accountName', accountName);
        formData.append('accountNumber', accountNumber);
        formData.append('ifscCode', ifscCode);
        formData.append('bankName', bankName);
      } else {
        formData.append('upiId', upiId);
      }

      if (screenshot) {
        formData.append('screenshot', screenshot);
      }

      const token = localStorage.getItem('token');
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        },
        body: formData
      });

      const data = await response.json();

      if (response.ok) {
        onSuccess();
      } else {
        toast.error(data.error || 'Failed to place order');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={true} onOpenChange={onClose}>
      <DialogContent className="bg-slate-900 border-slate-800 text-white max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Place New Order</DialogTitle>
          <DialogDescription className="text-slate-400">
            Fill in the details to sell your USDT
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* USDT Amount */}
          <div>
            <Label className="text-slate-300">USDT Amount *</Label>
            <Input
              type="number"
              step="0.01"
              placeholder="Enter amount"
              value={usdtAmount}
              onChange={(e) => setUsdtAmount(e.target.value)}
              required
              className="bg-slate-800 border-slate-700 text-white"
            />
            {usdtAmount && (
              <p className="text-sm text-cyan-400 mt-1">
                You will receive: ₹{inrAmount}
              </p>
            )}
            {settings?.maxOrderLimit && (
              <p className="text-xs text-slate-500 mt-1">
                Max limit: {settings.maxOrderLimit} USDT
              </p>
            )}
          </div>

          {/* Network */}
          <div>
            <Label className="text-slate-300">Network *</Label>
            <Select value={network} onValueChange={setNetwork}>
              <SelectTrigger className="bg-slate-800 border-slate-700 text-white">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="bg-slate-800 border-slate-700">
                <SelectItem value="TRC20">TRC20 (Tron)</SelectItem>
                <SelectItem value="BEP20">BEP20 (BSC)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Wallet Address Display */}
          <div className="p-3 bg-slate-800/50 rounded-lg border border-slate-700">
            <p className="text-xs text-slate-400 mb-1">Send USDT to this address:</p>
            <div className="flex items-center justify-between">
              <p className="text-white font-mono text-sm break-all">{walletAddress}</p>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => {
                  navigator.clipboard.writeText(walletAddress);
                  toast.success('Address copied!');
                }}
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Transaction Hash */}
          <div>
            <Label className="text-slate-300">Transaction Hash *</Label>
            <Input
              type="text"
              placeholder="Paste your transaction hash"
              value={transactionHash}
              onChange={(e) => setTransactionHash(e.target.value)}
              required
              className="bg-slate-800 border-slate-700 text-white font-mono text-sm"
            />
          </div>

          {/* Screenshot Upload */}
          <div>
            <Label className="text-slate-300">Transaction Screenshot (Optional)</Label>
            <Input
              type="file"
              accept="image/*"
              onChange={(e) => setScreenshot(e.target.files[0])}
              className="bg-slate-800 border-slate-700 text-white"
            />
            <p className="text-xs text-slate-500 mt-1">Recommended for faster verification</p>
          </div>

          {/* Payment Method */}
          <div>
            <Label className="text-slate-300">Payment Method *</Label>
            <div className="flex gap-4 mt-2">
              <Button
                type="button"
                variant={paymentMethod === 'bank' ? 'default' : 'outline'}
                onClick={() => setPaymentMethod('bank')}
                className={paymentMethod === 'bank' ? 'bg-cyan-500' : 'border-slate-700'}
              >
                Bank Account
              </Button>
              <Button
                type="button"
                variant={paymentMethod === 'upi' ? 'default' : 'outline'}
                onClick={() => setPaymentMethod('upi')}
                className={paymentMethod === 'upi' ? 'bg-cyan-500' : 'border-slate-700'}
              >
                UPI
              </Button>
            </div>
          </div>

          {/* Bank Details or UPI */}
          {paymentMethod === 'bank' ? (
            <div className="space-y-3">
              <div>
                <Label className="text-slate-300">Account Holder Name *</Label>
                <Input
                  type="text"
                  value={accountName}
                  onChange={(e) => setAccountName(e.target.value)}
                  required
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>
              <div>
                <Label className="text-slate-300">Account Number *</Label>
                <Input
                  type="text"
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  required
                  className="bg-slate-800 border-slate-700 text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-slate-300">IFSC Code *</Label>
                  <Input
                    type="text"
                    value={ifscCode}
                    onChange={(e) => setIfscCode(e.target.value.toUpperCase())}
                    required
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
                <div>
                  <Label className="text-slate-300">Bank Name *</Label>
                  <Input
                    type="text"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    required
                    className="bg-slate-800 border-slate-700 text-white"
                  />
                </div>
              </div>
            </div>
          ) : (
            <div>
              <Label className="text-slate-300">UPI ID *</Label>
              <Input
                type="text"
                placeholder="yourname@upi"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                required
                className="bg-slate-800 border-slate-700 text-white"
              />
            </div>
          )}

          <DialogFooter>
            <Button type="button" variant="outline" onClick={onClose} className="border-slate-700">
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={loading}
              className="bg-gradient-to-r from-cyan-500 to-blue-500"
            >
              {loading ? 'Submitting...' : 'Place Order'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
