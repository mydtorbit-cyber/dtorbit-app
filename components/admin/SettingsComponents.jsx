'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { 
  Gift, Percent, IndianRupee, Loader2, Save, RefreshCw,
  Wallet, Mail, Settings, Shield, AlertTriangle
} from 'lucide-react';
import { toast } from 'sonner';

// Referral Settings Component
export function ReferralSettings({ settings, onUpdate, loading }) {
  const [enabled, setEnabled] = useState(settings?.referral?.enabled ?? true);
  const [commissionType, setCommissionType] = useState(settings?.referral?.commissionType || 'percentage');
  const [commissionValue, setCommissionValue] = useState(settings?.referral?.commissionValue?.toString() || '5');
  const [minWithdrawal, setMinWithdrawal] = useState(settings?.referral?.minWithdrawal?.toString() || '100');

  useEffect(() => {
    if (settings?.referral) {
      setEnabled(settings.referral.enabled ?? true);
      setCommissionType(settings.referral.commissionType || 'percentage');
      setCommissionValue(settings.referral.commissionValue?.toString() || '5');
      setMinWithdrawal(settings.referral.minWithdrawal?.toString() || '100');
    }
  }, [settings]);

  const handleSave = () => {
    onUpdate({
      referral: {
        enabled,
        commissionType,
        commissionValue: parseFloat(commissionValue),
        minWithdrawal: parseFloat(minWithdrawal)
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl">
          <Gift className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Referral System Settings</h2>
          <p className="text-sm text-slate-500">Configure commission rates and rules</p>
        </div>
      </div>

      <Card className="bg-[#0f1419] border-slate-800/50">
        <CardContent className="pt-6 space-y-6">
          {/* Enable Toggle */}
          <div className="flex items-center justify-between p-4 bg-slate-800/30 rounded-xl">
            <div>
              <p className="text-white font-medium">Enable Referral System</p>
              <p className="text-sm text-slate-500">Allow users to earn via referrals</p>
            </div>
            <Switch checked={enabled} onCheckedChange={setEnabled} />
          </div>

          {enabled && (
            <>
              {/* Commission Type */}
              <div>
                <Label className="text-slate-300">Commission Type</Label>
                <Select value={commissionType} onValueChange={setCommissionType}>
                  <SelectTrigger className="bg-slate-800 border-slate-700 text-white mt-1">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-800 border-slate-700">
                    <SelectItem value="percentage">
                      <div className="flex items-center gap-2">
                        <Percent className="w-4 h-4 text-purple-400" />
                        Percentage of Deposit INR
                      </div>
                    </SelectItem>
                    <SelectItem value="fixed">
                      <div className="flex items-center gap-2">
                        <IndianRupee className="w-4 h-4 text-green-400" />
                        Fixed INR Amount
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Commission Value */}
              <div>
                <Label className="text-slate-300">
                  Commission Value ({commissionType === 'percentage' ? '%' : '₹'})
                </Label>
                <Input
                  type="number"
                  step={commissionType === 'percentage' ? '0.5' : '1'}
                  value={commissionValue}
                  onChange={(e) => setCommissionValue(e.target.value)}
                  className="bg-slate-800 border-slate-700 text-white mt-1"
                />
                <p className="text-xs text-slate-500 mt-1">
                  {commissionType === 'percentage' 
                    ? 'Percentage of credited INR amount after fee deduction' 
                    : 'Fixed INR credited per approved deposit'}
                </p>
              </div>

              {/* Min Withdrawal */}
              <div>
                <Label className="text-slate-300">Minimum Referral Withdrawal (₹)</Label>
                <Input
                  type="number"
                  value={minWithdrawal}
                  onChange={(e) => setMinWithdrawal(e.target.value)}
                  className="bg-slate-800 border-slate-700 text-white mt-1"
                />
              </div>

              {/* Preview */}
              <div className="p-4 bg-purple-500/10 border border-purple-500/30 rounded-xl">
                <p className="text-sm text-purple-400 font-medium mb-2">Commission Preview</p>
                <p className="text-slate-300 text-sm">
                  For a ₹10,000 deposit, referrer earns: {' '}
                  <span className="text-white font-bold">
                    {commissionType === 'percentage' 
                      ? `₹${(10000 * parseFloat(commissionValue || 0) / 100).toFixed(2)}` 
                      : `₹${parseFloat(commissionValue || 0).toFixed(2)}`}
                  </span>
                </p>
              </div>
            </>
          )}

          <Button 
            onClick={handleSave} 
            disabled={loading}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 h-12"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            Save Referral Settings
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

// Fee Settings Component
export function FeeSettings({ settings, onUpdate, loading }) {
  const [enabled, setEnabled] = useState(settings?.depositFee?.enabled ?? true);
  const [threshold, setThreshold] = useState(settings?.depositFee?.threshold?.toString() || '500');
  const [feeAmount, setFeeAmount] = useState(settings?.depositFee?.feeAmount?.toString() || '1.5');
  const [minDeposit, setMinDeposit] = useState(settings?.depositFee?.minDeposit?.toString() || '2');

  useEffect(() => {
    if (settings?.depositFee) {
      setEnabled(settings.depositFee.enabled ?? true);
      setThreshold(settings.depositFee.threshold?.toString() || '500');
      setFeeAmount(settings.depositFee.feeAmount?.toString() || '1.5');
      setMinDeposit(settings.depositFee.minDeposit?.toString() || '2');
    }
  }, [settings]);

  const handleSave = () => {
    onUpdate({
      depositFee: {
        enabled,
        threshold: parseFloat(threshold),
        feeAmount: parseFloat(feeAmount),
        minDeposit: parseFloat(minDeposit)
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl">
          <Percent className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Deposit Fee Settings</h2>
          <p className="text-sm text-slate-500">Configure fees for small deposits</p>
        </div>
      </div>

      <Card className="bg-[#0f1419] border-slate-800/50">
        <CardContent className="pt-6 space-y-6">
          {/* Enable Toggle */}
          <div className="flex items-center justify-between p-4 bg-slate-800/30 rounded-xl">
            <div>
              <p className="text-white font-medium">Enable Deposit Fee</p>
              <p className="text-sm text-slate-500">Charge fee for small deposits</p>
            </div>
            <Switch checked={enabled} onCheckedChange={setEnabled} />
          </div>

          {enabled && (
            <>
              <div className="grid md:grid-cols-2 gap-4">
                {/* Threshold */}
                <div>
                  <Label className="text-slate-300">Fee Threshold (USDT)</Label>
                  <Input
                    type="number"
                    value={threshold}
                    onChange={(e) => setThreshold(e.target.value)}
                    className="bg-slate-800 border-slate-700 text-white mt-1"
                  />
                  <p className="text-xs text-slate-500 mt-1">Fee applies for deposits below this</p>
                </div>

                {/* Fee Amount */}
                <div>
                  <Label className="text-slate-300">Fee Amount (USDT)</Label>
                  <Input
                    type="number"
                    step="0.1"
                    value={feeAmount}
                    onChange={(e) => setFeeAmount(e.target.value)}
                    className="bg-slate-800 border-slate-700 text-white mt-1"
                  />
                </div>
              </div>

              {/* Min Deposit */}
              <div>
                <Label className="text-slate-300">Minimum Deposit (USDT)</Label>
                <Input
                  type="number"
                  value={minDeposit}
                  onChange={(e) => setMinDeposit(e.target.value)}
                  className="bg-slate-800 border-slate-700 text-white mt-1"
                />
                <p className="text-xs text-slate-500 mt-1">Must be greater than fee amount</p>
              </div>

              {/* Preview */}
              <div className="p-4 bg-yellow-500/10 border border-yellow-500/30 rounded-xl space-y-2">
                <p className="text-sm text-yellow-400 font-medium">Fee Rules Preview</p>
                <p className="text-slate-300 text-sm">
                  ✓ Deposits 1-{parseInt(threshold)-1} USDT: <span className="text-yellow-400 font-bold">{feeAmount} USDT fee</span>
                </p>
                <p className="text-slate-300 text-sm">
                  ✓ Deposits {threshold}+ USDT: <span className="text-green-400 font-bold">No fee</span>
                </p>
                <p className="text-slate-300 text-sm">
                  ✓ Minimum deposit: <span className="text-white font-bold">{minDeposit} USDT</span>
                </p>
              </div>
            </>
          )}

          <Button 
            onClick={handleSave} 
            disabled={loading}
            className="w-full bg-gradient-to-r from-yellow-500 to-orange-500 h-12"
          >
            {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            Save Fee Settings
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

// Wallet Settings Component with Enable/Disable
export function WalletSettings({ settings, onUpdate, loading }) {
  const [trc20Wallet, setTrc20Wallet] = useState('');
  const [trc20Enabled, setTrc20Enabled] = useState(true);
  const [bep20Wallet, setBep20Wallet] = useState('');
  const [bep20Enabled, setBep20Enabled] = useState(true);

  useEffect(() => {
    if (settings) {
      // Try new structure first, fallback to legacy
      if (settings.wallets) {
        setTrc20Wallet(settings.wallets.TRC20?.address || settings.walletAddresses?.TRC20 || '');
        setTrc20Enabled(settings.wallets.TRC20?.enabled ?? true);
        setBep20Wallet(settings.wallets.BEP20?.address || settings.walletAddresses?.BEP20 || '');
        setBep20Enabled(settings.wallets.BEP20?.enabled ?? true);
      } else if (settings.walletAddresses) {
        setTrc20Wallet(settings.walletAddresses.TRC20 || '');
        setBep20Wallet(settings.walletAddresses.BEP20 || '');
      }
    }
  }, [settings]);

  const handleSave = () => {
    onUpdate({
      wallets: {
        TRC20: { address: trc20Wallet, enabled: trc20Enabled },
        BEP20: { address: bep20Wallet, enabled: bep20Enabled }
      },
      walletAddresses: {
        TRC20: trc20Wallet,
        BEP20: bep20Wallet
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-xl">
          <Wallet className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Wallet Addresses</h2>
          <p className="text-sm text-slate-500">Configure USDT receiving addresses & network availability</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* TRC20 Wallet */}
        <Card className={`bg-[#0f1419] border-slate-800/50 ${!trc20Enabled ? 'opacity-60' : ''}`}>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-white text-base flex items-center gap-2">
                <div className={`w-2 h-2 ${trc20Enabled ? 'bg-red-500' : 'bg-slate-500'} rounded-full`}></div>
                TRC20 (TRON)
              </CardTitle>
              <div className="flex items-center gap-2">
                <span className={`text-xs ${trc20Enabled ? 'text-green-400' : 'text-slate-500'}`}>
                  {trc20Enabled ? 'Enabled' : 'Disabled'}
                </span>
                <Switch
                  checked={trc20Enabled}
                  onCheckedChange={setTrc20Enabled}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-slate-300">Wallet Address</Label>
              <Input
                value={trc20Wallet}
                onChange={(e) => setTrc20Wallet(e.target.value)}
                placeholder="Enter TRC20 wallet address (T...)"
                className="bg-slate-800 border-slate-700 text-white font-mono text-sm mt-1"
                disabled={!trc20Enabled}
              />
            </div>
            {trc20Wallet && trc20Enabled ? (
              <div className="flex items-center gap-2 text-green-400 text-sm">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                Active - Users can deposit via TRC20
              </div>
            ) : !trc20Enabled ? (
              <div className="flex items-center gap-2 text-slate-500 text-sm">
                <div className="w-2 h-2 bg-slate-500 rounded-full"></div>
                Disabled - Hidden from users
              </div>
            ) : (
              <div className="flex items-center gap-2 text-yellow-400 text-sm">
                <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                No address configured
              </div>
            )}
          </CardContent>
        </Card>

        {/* BEP20 Wallet */}
        <Card className={`bg-[#0f1419] border-slate-800/50 ${!bep20Enabled ? 'opacity-60' : ''}`}>
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-white text-base flex items-center gap-2">
                <div className={`w-2 h-2 ${bep20Enabled ? 'bg-yellow-500' : 'bg-slate-500'} rounded-full`}></div>
                BEP20 (BSC)
              </CardTitle>
              <div className="flex items-center gap-2">
                <span className={`text-xs ${bep20Enabled ? 'text-green-400' : 'text-slate-500'}`}>
                  {bep20Enabled ? 'Enabled' : 'Disabled'}
                </span>
                <Switch
                  checked={bep20Enabled}
                  onCheckedChange={setBep20Enabled}
                />
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-slate-300">Wallet Address</Label>
              <Input
                value={bep20Wallet}
                onChange={(e) => setBep20Wallet(e.target.value)}
                placeholder="Enter BEP20 wallet address (0x...)"
                className="bg-slate-800 border-slate-700 text-white font-mono text-sm mt-1"
                disabled={!bep20Enabled}
              />
            </div>
            {bep20Wallet && bep20Enabled ? (
              <div className="flex items-center gap-2 text-green-400 text-sm">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                Active - Users can deposit via BEP20
              </div>
            ) : !bep20Enabled ? (
              <div className="flex items-center gap-2 text-slate-500 text-sm">
                <div className="w-2 h-2 bg-slate-500 rounded-full"></div>
                Disabled - Hidden from users
              </div>
            ) : (
              <div className="flex items-center gap-2 text-yellow-400 text-sm">
                <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                No address configured
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Status Summary */}
      <Card className="bg-slate-800/30 border-slate-700/50">
        <CardContent className="pt-4">
          <p className="text-sm text-slate-400 mb-2">Network Status Summary:</p>
          <div className="flex gap-4">
            <div className={`px-3 py-1.5 rounded-lg text-sm ${trc20Enabled && trc20Wallet ? 'bg-green-500/10 text-green-400' : 'bg-slate-700/50 text-slate-500'}`}>
              TRC20: {trc20Enabled && trc20Wallet ? '✓ Active' : trc20Enabled ? '⚠ No Address' : '✗ Disabled'}
            </div>
            <div className={`px-3 py-1.5 rounded-lg text-sm ${bep20Enabled && bep20Wallet ? 'bg-green-500/10 text-green-400' : 'bg-slate-700/50 text-slate-500'}`}>
              BEP20: {bep20Enabled && bep20Wallet ? '✓ Active' : bep20Enabled ? '⚠ No Address' : '✗ Disabled'}
            </div>
          </div>
        </CardContent>
      </Card>

      <Button 
        onClick={handleSave} 
        disabled={loading}
        className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 h-12"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
        Save Wallet Settings
      </Button>
    </div>
  );
}

// Email Settings Component (Placeholder)
export function EmailSettings() {
  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl">
          <Mail className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Email Settings</h2>
          <p className="text-sm text-slate-500">Configure email notifications</p>
        </div>
      </div>

      <Card className="bg-[#0f1419] border-slate-800/50">
        <CardContent className="py-12 text-center">
          <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
            <Mail className="w-8 h-8 text-slate-500" />
          </div>
          <h3 className="text-xl font-bold text-white mb-2">Email System Not Configured</h3>
          <p className="text-slate-400 mb-4">
            Email notifications require SMTP configuration or an email service provider.
          </p>
          <div className="flex items-center justify-center gap-2 text-yellow-400 text-sm">
            <AlertTriangle className="w-4 h-4" />
            Coming Soon
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

// System Settings Component
export function SystemSettings({ settings, onUpdate, loading }) {
  const [usdtBuyRate, setUsdtBuyRate] = useState(settings?.usdtBuyRate?.toString() || '92.5');
  const [minWithdrawal, setMinWithdrawal] = useState(settings?.minWithdrawal?.toString() || '100');
  const [maxWithdrawal, setMaxWithdrawal] = useState(settings?.maxWithdrawal?.toString() || '50000');

  useEffect(() => {
    if (settings) {
      setUsdtBuyRate(settings.usdtBuyRate?.toString() || '92.5');
      setMinWithdrawal(settings.minWithdrawal?.toString() || '100');
      setMaxWithdrawal(settings.maxWithdrawal?.toString() || '50000');
    }
  }, [settings]);

  const handleSave = () => {
    onUpdate({
      usdtBuyRate: parseFloat(usdtBuyRate),
      minWithdrawal: parseFloat(minWithdrawal),
      maxWithdrawal: parseFloat(maxWithdrawal)
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-gradient-to-br from-slate-500 to-slate-700 rounded-xl">
          <Settings className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">System Settings</h2>
          <p className="text-sm text-slate-500">Core platform configuration</p>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Exchange Rate */}
        <Card className="bg-[#0f1419] border-slate-800/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-white text-base">Exchange Rate</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label className="text-slate-300">USDT Buy Rate (₹)</Label>
              <Input
                type="number"
                step="0.01"
                value={usdtBuyRate}
                onChange={(e) => setUsdtBuyRate(e.target.value)}
                className="bg-slate-800 border-slate-700 text-white mt-1"
              />
              <p className="text-xs text-slate-500 mt-1">INR per 1 USDT</p>
            </div>
            <div className="p-3 bg-cyan-500/10 border border-cyan-500/30 rounded-lg">
              <p className="text-sm text-cyan-400">
                100 USDT = ₹{(100 * parseFloat(usdtBuyRate || 0)).toLocaleString('en-IN')}
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Withdrawal Limits */}
        <Card className="bg-[#0f1419] border-slate-800/50">
          <CardHeader className="pb-2">
            <CardTitle className="text-white text-base">Withdrawal Limits</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <Label className="text-slate-300">Minimum (₹)</Label>
                <Input
                  type="number"
                  value={minWithdrawal}
                  onChange={(e) => setMinWithdrawal(e.target.value)}
                  className="bg-slate-800 border-slate-700 text-white mt-1"
                />
              </div>
              <div>
                <Label className="text-slate-300">Maximum (₹)</Label>
                <Input
                  type="number"
                  value={maxWithdrawal}
                  onChange={(e) => setMaxWithdrawal(e.target.value)}
                  className="bg-slate-800 border-slate-700 text-white mt-1"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Button 
        onClick={handleSave} 
        disabled={loading}
        className="w-full bg-gradient-to-r from-slate-600 to-slate-700 h-12"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
        Save System Settings
      </Button>
    </div>
  );
}

// Support Contact Settings Component
export function SupportSettings({ settings, onUpdate, loading }) {
  const [telegramUsername, setTelegramUsername] = useState(settings?.support?.telegramUsername || '');
  const [email, setEmail] = useState(settings?.support?.email || '');

  useEffect(() => {
    if (settings?.support) {
      setTelegramUsername(settings.support.telegramUsername || '');
      setEmail(settings.support.email || '');
    }
  }, [settings]);

  const handleSave = () => {
    onUpdate({
      support: {
        telegramUsername: telegramUsername.replace('@', '').trim(),
        email: email.trim()
      }
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-gradient-to-br from-cyan-500 to-blue-500 rounded-xl">
          <Mail className="w-6 h-6 text-white" />
        </div>
        <div>
          <h2 className="text-xl font-bold text-white">Support Contact Settings</h2>
          <p className="text-sm text-slate-500">Configure customer support channels</p>
        </div>
      </div>

      <Card className="bg-[#0f1419] border-slate-800/50">
        <CardContent className="pt-6 space-y-6">
          {/* Telegram Username */}
          <div className="p-4 bg-blue-500/10 border border-blue-500/20 rounded-xl">
            <div className="flex items-center gap-3 mb-4">
              <svg className="w-6 h-6 text-blue-400" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/>
              </svg>
              <div>
                <p className="text-white font-medium">Telegram Support ID</p>
                <p className="text-sm text-slate-500">Username without @ symbol</p>
              </div>
            </div>
            <Input
              value={telegramUsername}
              onChange={(e) => setTelegramUsername(e.target.value)}
              placeholder="dtorbit_support"
              className="bg-slate-800 border-slate-700 text-white"
            />
            {telegramUsername && (
              <div className="mt-3 flex items-center gap-2">
                <span className="text-xs text-slate-500">Preview:</span>
                <a 
                  href={`https://t.me/${telegramUsername.replace('@', '')}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-sm text-blue-400 hover:underline"
                >
                  t.me/{telegramUsername.replace('@', '')}
                </a>
              </div>
            )}
          </div>

          {/* Support Email */}
          <div className="p-4 bg-slate-800/30 rounded-xl">
            <div className="flex items-center gap-3 mb-4">
              <Mail className="w-6 h-6 text-slate-400" />
              <div>
                <p className="text-white font-medium">Support Email</p>
                <p className="text-sm text-slate-500">Customer support email address</p>
              </div>
            </div>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="support@dtorbit.com"
              className="bg-slate-800 border-slate-700 text-white"
            />
          </div>

          {/* Info Box */}
          <div className="p-4 bg-yellow-500/10 border border-yellow-500/20 rounded-xl">
            <div className="flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0 mt-0.5" />
              <div>
                <p className="text-sm text-yellow-400 font-medium">Important</p>
                <p className="text-xs text-slate-400 mt-1">
                  These contact details will be displayed on the landing page and user dashboard. 
                  Leave fields empty to hide them from users.
                </p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      <Button 
        onClick={handleSave} 
        disabled={loading}
        className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 h-12"
      >
        {loading ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
        Save Support Settings
      </Button>
    </div>
  );
}
