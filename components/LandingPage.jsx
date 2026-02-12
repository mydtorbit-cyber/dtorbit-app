'use client';

import { useState, useEffect } from 'react';
import { 
  Wallet, ArrowRight, Shield, Clock, Users, BadgePercent,
  ArrowDownToLine, Repeat, Building2, ChevronRight, 
  CheckCircle2, TrendingUp, Zap, Lock, Bell, Mail,
  ExternalLink, Star
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

export default function LandingPage({ onLogin, onRegister }) {
  const [usdtRate, setUsdtRate] = useState(0);
  const [rateLoading, setRateLoading] = useState(true);

  useEffect(() => {
    fetchRate();
  }, []);

  const fetchRate = async () => {
    try {
      const response = await fetch('/api/settings');
      if (response.ok) {
        const data = await response.json();
        setUsdtRate(data.settings?.usdtBuyRate || 0);
      }
    } catch (error) {
      console.error('Failed to fetch rate');
    } finally {
      setRateLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 overflow-x-hidden">
      {/* Navigation Bar */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-lg border-b border-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-r from-cyan-500 to-blue-500 p-2 rounded-xl">
                <Wallet className="w-6 h-6 text-white" />
              </div>
              <span className="text-xl font-bold text-white">DT Orbit</span>
            </div>
            <div className="flex items-center gap-3">
              <Button 
                variant="ghost" 
                onClick={onLogin}
                className="text-slate-300 hover:text-white hover:bg-slate-800"
              >
                Login
              </Button>
              <Button 
                onClick={onRegister}
                className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white"
              >
                Get Started
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-24 pb-16 md:pt-32 md:pb-24 px-4">
        {/* Background Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-cyan-500/10 rounded-full blur-3xl"></div>
          <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center max-w-3xl mx-auto">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-cyan-500/10 border border-cyan-500/30 rounded-full px-4 py-2 mb-6">
              <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
              <span className="text-cyan-400 text-sm font-medium">Secure P2P Exchange</span>
            </div>

            {/* Main Heading */}
            <h1 className="text-4xl md:text-6xl font-bold text-white mb-6 leading-tight">
              Sell USDT & Get{' '}
              <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">
                Instant INR
              </span>
            </h1>

            {/* Subheading */}
            <p className="text-xl md:text-2xl text-slate-400 mb-8">
              <span className="text-cyan-400">Secure</span> • <span className="text-green-400">Fast</span> • <span className="text-blue-400">Transparent</span> Crypto Buy Desk
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center mb-12">
              <Button 
                size="lg" 
                onClick={onRegister}
                className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white h-14 px-8 text-lg rounded-xl shadow-lg shadow-cyan-500/25"
              >
                Get Started
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
              <Button 
                size="lg" 
                variant="outline"
                onClick={onLogin}
                className="border-slate-700 bg-slate-800/50 text-white hover:bg-slate-700 h-14 px-8 text-lg rounded-xl"
              >
                Login to Account
              </Button>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap justify-center gap-6 text-sm text-slate-400">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-green-400" />
                <span>100% Secure</span>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-cyan-400" />
                <span>Fast Processing</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-4 h-4 text-blue-400" />
                <span>Trusted by Many</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Rate Section */}
      <section className="py-8 px-4">
        <div className="max-w-7xl mx-auto">
          <Card className="bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-cyan-500/30 overflow-hidden">
            <CardContent className="py-6 md:py-8">
              <div className="flex flex-col md:flex-row items-center justify-between gap-4">
                <div className="flex items-center gap-4">
                  <div className="p-3 bg-green-500/20 rounded-xl">
                    <TrendingUp className="w-8 h-8 text-green-400" />
                  </div>
                  <div>
                    <p className="text-slate-400 text-sm">Current USDT Buy Rate</p>
                    <div className="flex items-baseline gap-2">
                      {rateLoading ? (
                        <div className="h-10 w-32 bg-slate-700 animate-pulse rounded"></div>
                      ) : (
                        <>
                          <span className="text-4xl md:text-5xl font-bold text-white">₹{usdtRate}</span>
                          <span className="text-slate-400">per USDT</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-green-400 bg-green-500/10 px-4 py-2 rounded-full">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span className="text-sm font-medium">Live Rate</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-16 md:py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">How It Works</h2>
            <p className="text-slate-400 text-lg">Simple 3-step process to convert your USDT to INR</p>
          </div>

          <div className="grid md:grid-cols-3 gap-6 md:gap-8">
            {/* Step 1 */}
            <div className="relative group">
              <Card className="bg-slate-900/50 border-slate-800 hover:border-cyan-500/50 transition-all duration-300 h-full">
                <CardContent className="pt-8 pb-6 px-6">
                  <div className="absolute -top-4 left-6 bg-gradient-to-r from-cyan-500 to-blue-500 text-white text-sm font-bold w-8 h-8 rounded-full flex items-center justify-center">
                    1
                  </div>
                  <div className="p-4 bg-cyan-500/10 rounded-2xl w-fit mb-4">
                    <ArrowDownToLine className="w-8 h-8 text-cyan-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Deposit USDT</h3>
                  <p className="text-slate-400">
                    Transfer USDT to our secure wallet via TRC20 or BEP20 network. Fast confirmation.
                  </p>
                </CardContent>
              </Card>
              {/* Arrow for desktop */}
              <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2 z-10">
                <ChevronRight className="w-8 h-8 text-slate-600" />
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative group">
              <Card className="bg-slate-900/50 border-slate-800 hover:border-green-500/50 transition-all duration-300 h-full">
                <CardContent className="pt-8 pb-6 px-6">
                  <div className="absolute -top-4 left-6 bg-gradient-to-r from-green-500 to-emerald-500 text-white text-sm font-bold w-8 h-8 rounded-full flex items-center justify-center">
                    2
                  </div>
                  <div className="p-4 bg-green-500/10 rounded-2xl w-fit mb-4">
                    <Repeat className="w-8 h-8 text-green-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">We Convert to INR</h3>
                  <p className="text-slate-400">
                    We verify your deposit and convert at the best rate. Manual verification for security.
                  </p>
                </CardContent>
              </Card>
              {/* Arrow for desktop */}
              <div className="hidden md:block absolute top-1/2 -right-4 transform -translate-y-1/2 z-10">
                <ChevronRight className="w-8 h-8 text-slate-600" />
              </div>
            </div>

            {/* Step 3 */}
            <div className="relative group">
              <Card className="bg-slate-900/50 border-slate-800 hover:border-blue-500/50 transition-all duration-300 h-full">
                <CardContent className="pt-8 pb-6 px-6">
                  <div className="absolute -top-4 left-6 bg-gradient-to-r from-blue-500 to-purple-500 text-white text-sm font-bold w-8 h-8 rounded-full flex items-center justify-center">
                    3
                  </div>
                  <div className="p-4 bg-blue-500/10 rounded-2xl w-fit mb-4">
                    <Building2 className="w-8 h-8 text-blue-400" />
                  </div>
                  <h3 className="text-xl font-bold text-white mb-2">Withdraw to Bank/UPI</h3>
                  <p className="text-slate-400">
                    Withdraw INR directly to your bank account or UPI. Quick and hassle-free.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Us Section */}
      <section className="py-16 md:py-24 px-4 bg-slate-900/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Why Choose DT Orbit?</h2>
            <p className="text-slate-400 text-lg">Trusted by users for secure crypto to INR conversion</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Feature 1 */}
            <Card className="bg-slate-900/50 border-slate-800 hover:border-slate-700 transition-all group">
              <CardContent className="pt-6 pb-6 px-6 text-center">
                <div className="p-4 bg-green-500/10 rounded-2xl w-fit mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Shield className="w-8 h-8 text-green-400" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Manual Verification</h3>
                <p className="text-slate-400 text-sm">
                  Every transaction is manually verified for maximum security
                </p>
              </CardContent>
            </Card>

            {/* Feature 2 */}
            <Card className="bg-slate-900/50 border-slate-800 hover:border-slate-700 transition-all group">
              <CardContent className="pt-6 pb-6 px-6 text-center">
                <div className="p-4 bg-cyan-500/10 rounded-2xl w-fit mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <BadgePercent className="w-8 h-8 text-cyan-400" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Transparent Fees</h3>
                <p className="text-slate-400 text-sm">
                  Clear fee structure with no hidden charges
                </p>
              </CardContent>
            </Card>

            {/* Feature 3 */}
            <Card className="bg-slate-900/50 border-slate-800 hover:border-slate-700 transition-all group">
              <CardContent className="pt-6 pb-6 px-6 text-center">
                <div className="p-4 bg-purple-500/10 rounded-2xl w-fit mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Users className="w-8 h-8 text-purple-400" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Referral Rewards</h3>
                <p className="text-slate-400 text-sm">
                  Earn commission on every deposit from your referrals
                </p>
              </CardContent>
            </Card>

            {/* Feature 4 */}
            <Card className="bg-slate-900/50 border-slate-800 hover:border-slate-700 transition-all group">
              <CardContent className="pt-6 pb-6 px-6 text-center">
                <div className="p-4 bg-blue-500/10 rounded-2xl w-fit mx-auto mb-4 group-hover:scale-110 transition-transform">
                  <Lock className="w-8 h-8 text-blue-400" />
                </div>
                <h3 className="text-lg font-bold text-white mb-2">Secure Wallet</h3>
                <p className="text-slate-400 text-sm">
                  Your funds are safe with our secure wallet system
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Referral Program Section */}
      <section className="py-16 md:py-24 px-4">
        <div className="max-w-7xl mx-auto">
          <Card className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border-purple-500/30 overflow-hidden">
            <CardContent className="py-12 px-6 md:px-12">
              <div className="flex flex-col md:flex-row items-center gap-8">
                <div className="flex-1 text-center md:text-left">
                  <div className="inline-flex items-center gap-2 bg-purple-500/20 rounded-full px-4 py-2 mb-4">
                    <Star className="w-4 h-4 text-yellow-400" />
                    <span className="text-purple-300 text-sm font-medium">Referral Program</span>
                  </div>
                  <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
                    Invite Friends & <span className="text-purple-400">Earn Commission</span>
                  </h2>
                  <p className="text-slate-400 text-lg mb-6">
                    Share your referral code and earn commission on every deposit made by your friends. 
                    The more you refer, the more you earn!
                  </p>
                  <Button 
                    size="lg" 
                    onClick={onRegister}
                    className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white h-12 px-8 rounded-xl"
                  >
                    Create Account & Earn
                    <ArrowRight className="w-5 h-5 ml-2" />
                  </Button>
                </div>
                <div className="flex-shrink-0">
                  <div className="relative">
                    <div className="bg-gradient-to-br from-purple-500/20 to-pink-500/20 p-8 rounded-3xl border border-purple-500/30">
                      <Users className="w-24 h-24 text-purple-400" />
                    </div>
                    <div className="absolute -top-2 -right-2 bg-yellow-500 text-black text-xs font-bold px-3 py-1 rounded-full">
                      EARN ₹
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Trust Indicators Section */}
      <section className="py-16 md:py-24 px-4 bg-slate-900/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Trust & Security</h2>
            <p className="text-slate-400 text-lg">Your security is our top priority</p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="flex items-center gap-4 bg-slate-900/50 border border-slate-800 rounded-xl p-5">
              <div className="p-3 bg-green-500/10 rounded-xl">
                <CheckCircle2 className="w-6 h-6 text-green-400" />
              </div>
              <div>
                <p className="text-white font-semibold">Secure Transactions</p>
                <p className="text-slate-500 text-sm">End-to-end encrypted</p>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-slate-900/50 border border-slate-800 rounded-xl p-5">
              <div className="p-3 bg-cyan-500/10 rounded-xl">
                <Shield className="w-6 h-6 text-cyan-400" />
              </div>
              <div>
                <p className="text-white font-semibold">Manual Approval</p>
                <p className="text-slate-500 text-sm">Human verified</p>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-slate-900/50 border border-slate-800 rounded-xl p-5">
              <div className="p-3 bg-yellow-500/10 rounded-xl">
                <BadgePercent className="w-6 h-6 text-yellow-400" />
              </div>
              <div>
                <p className="text-white font-semibold">Transparent Fees</p>
                <p className="text-slate-500 text-sm">No hidden costs</p>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-slate-900/50 border border-slate-800 rounded-xl p-5">
              <div className="p-3 bg-blue-500/10 rounded-xl">
                <Bell className="w-6 h-6 text-blue-400" />
              </div>
              <div>
                <p className="text-white font-semibold">Real-time Updates</p>
                <p className="text-slate-500 text-sm">Instant notifications</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 md:py-24 px-4">
        <div className="max-w-4xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">
            Ready to Convert Your USDT?
          </h2>
          <p className="text-slate-400 text-lg mb-8">
            Join thousands of users who trust DT Orbit for their crypto to INR conversion.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              onClick={onRegister}
              className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white h-14 px-10 text-lg rounded-xl shadow-lg shadow-cyan-500/25"
            >
              Create Free Account
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
            <Button 
              size="lg" 
              variant="outline"
              onClick={onLogin}
              className="border-slate-700 bg-slate-800/50 text-white hover:bg-slate-700 h-14 px-10 text-lg rounded-xl"
            >
              Already have account? Login
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-slate-800 bg-slate-950/50">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-4 gap-8 mb-8">
            {/* Brand */}
            <div className="md:col-span-2">
              <div className="flex items-center gap-3 mb-4">
                <div className="bg-gradient-to-r from-cyan-500 to-blue-500 p-2 rounded-xl">
                  <Wallet className="w-6 h-6 text-white" />
                </div>
                <span className="text-xl font-bold text-white">DT Orbit</span>
              </div>
              <p className="text-slate-400 text-sm max-w-xs">
                Secure P2P USDT to INR exchange platform. Fast, reliable, and transparent crypto buy desk.
              </p>
            </div>

            {/* Links */}
            <div>
              <h4 className="text-white font-semibold mb-4">Quick Links</h4>
              <ul className="space-y-2">
                <li>
                  <button onClick={onLogin} className="text-slate-400 hover:text-cyan-400 text-sm transition-colors">
                    Login
                  </button>
                </li>
                <li>
                  <button onClick={onRegister} className="text-slate-400 hover:text-cyan-400 text-sm transition-colors">
                    Register
                  </button>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="text-white font-semibold mb-4">Legal</h4>
              <ul className="space-y-2">
                <li>
                  <a href="#" className="text-slate-400 hover:text-cyan-400 text-sm transition-colors">
                    Terms & Conditions
                  </a>
                </li>
                <li>
                  <a href="#" className="text-slate-400 hover:text-cyan-400 text-sm transition-colors">
                    Privacy Policy
                  </a>
                </li>
                <li>
                  <a href="#" className="text-slate-400 hover:text-cyan-400 text-sm transition-colors">
                    About Us
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Bottom Footer */}
          <div className="pt-8 border-t border-slate-800 flex flex-col md:flex-row items-center justify-between gap-4">
            <p className="text-slate-500 text-sm">
              © {new Date().getFullYear()} DT Orbit. All rights reserved.
            </p>
            <div className="flex items-center gap-2 text-slate-500 text-sm">
              <Mail className="w-4 h-4" />
              <span>support@dtorbit.com</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
