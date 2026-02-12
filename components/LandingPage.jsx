'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  Wallet, ArrowRight, Shield, Clock, Users, BadgePercent,
  ArrowDownToLine, Repeat, Building2, 
  CheckCircle2, TrendingUp, Zap, Lock, Bell,
  Star, ChevronDown, Sparkles
} from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function LandingPage({ onLogin, onRegister }) {
  const [usdtRate, setUsdtRate] = useState(0);
  const [rateLoading, setRateLoading] = useState(true);
  const [visibleSections, setVisibleSections] = useState({});
  const sectionRefs = useRef({});

  useEffect(() => {
    fetchRate();
    setupIntersectionObserver();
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

  const setupIntersectionObserver = () => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisibleSections((prev) => ({
              ...prev,
              [entry.target.id]: true,
            }));
          }
        });
      },
      { threshold: 0.1, rootMargin: '0px 0px -50px 0px' }
    );

    // Observe sections after mount
    setTimeout(() => {
      document.querySelectorAll('[data-animate]').forEach((el) => {
        observer.observe(el);
      });
    }, 100);

    return () => observer.disconnect();
  };

  const scrollToContent = () => {
    document.getElementById('how-it-works')?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-[#0a0e17] via-[#0d1320] to-[#111827] overflow-x-hidden">
      {/* ===== MINIMAL APP HEADER ===== */}
      <header className="fixed top-0 left-0 right-0 z-50 safe-area-top">
        <div className="bg-[#0a0e17]/80 backdrop-blur-xl border-b border-white/5">
          <div className="flex items-center justify-between px-4 py-3">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
                <Wallet className="w-5 h-5 text-white" />
              </div>
              <span className="text-lg font-bold text-white">DT Orbit</span>
            </div>
            <button 
              onClick={onLogin}
              className="text-sm text-slate-400 hover:text-white transition-colors px-3 py-1.5"
            >
              Login
            </button>
          </div>
        </div>
      </header>

      {/* ===== FULLSCREEN HERO SECTION ===== */}
      <section className="min-h-screen flex flex-col items-center justify-center px-6 pt-16 pb-32 relative">
        {/* Background Glow */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-[500px] h-[500px] bg-cyan-500/10 rounded-full blur-[100px]"></div>
          <div className="absolute bottom-1/4 left-1/4 w-[300px] h-[300px] bg-blue-500/10 rounded-full blur-[80px]"></div>
        </div>

        <div className="relative z-10 text-center max-w-sm mx-auto">
          {/* Live Badge */}
          <div className="inline-flex items-center gap-2 bg-green-500/10 border border-green-500/20 rounded-full px-4 py-2 mb-6 animate-fadeIn">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
            </span>
            <span className="text-green-400 text-sm font-medium">Live Exchange</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl font-bold text-white mb-4 leading-tight animate-fadeIn">
            Sell USDT
            <br />
            <span className="bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-400 bg-clip-text text-transparent">
              Get Instant INR
            </span>
          </h1>

          {/* Subtext */}
          <p className="text-slate-400 text-lg mb-8 animate-fadeIn">
            Secure • Fast • Transparent
          </p>

          {/* Live Rate Card */}
          <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-3xl p-5 mb-8 animate-fadeIn">
            <div className="flex items-center justify-between">
              <div className="text-left">
                <p className="text-xs text-slate-500 uppercase tracking-wider">Current Rate</p>
                {rateLoading ? (
                  <div className="h-9 w-24 bg-slate-700/50 animate-pulse rounded mt-1"></div>
                ) : (
                  <p className="text-3xl font-bold text-white mt-1">₹{usdtRate}</p>
                )}
              </div>
              <div className="text-right">
                <p className="text-xs text-slate-500">per USDT</p>
                <div className="flex items-center gap-1 mt-2">
                  <TrendingUp className="w-4 h-4 text-green-400" />
                  <span className="text-green-400 text-sm font-medium">Live</span>
                </div>
              </div>
            </div>
          </div>

          {/* Primary CTA */}
          <Button 
            onClick={onRegister}
            className="w-full h-14 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white text-lg font-semibold rounded-2xl shadow-lg shadow-cyan-500/20 active:scale-[0.98] transition-all animate-fadeIn"
          >
            Start Selling USDT
            <ArrowRight className="w-5 h-5 ml-2" />
          </Button>

          {/* Scroll Indicator */}
          <button 
            onClick={scrollToContent}
            className="absolute bottom-8 left-1/2 -translate-x-1/2 text-slate-500 animate-bounce"
          >
            <ChevronDown className="w-6 h-6" />
          </button>
        </div>
      </section>

      {/* ===== HOW IT WORKS SECTION ===== */}
      <section id="how-it-works" className="px-4 py-12" data-animate>
        <div className={`max-w-sm mx-auto transition-all duration-700 ${visibleSections['how-it-works'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">How It Works</h2>
            <p className="text-slate-500 text-sm">3 simple steps</p>
          </div>

          <div className="space-y-4">
            {/* Step 1 */}
            <div className="bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 rounded-3xl p-5 backdrop-blur-sm">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <ArrowDownToLine className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs text-cyan-400 font-semibold">STEP 1</span>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-1">Deposit USDT</h3>
                  <p className="text-sm text-slate-400">Send USDT via TRC20 or BEP20 to our secure wallet</p>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 rounded-3xl p-5 backdrop-blur-sm">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <Repeat className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs text-green-400 font-semibold">STEP 2</span>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-1">We Convert</h3>
                  <p className="text-sm text-slate-400">Your USDT is verified and converted at live rates</p>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="bg-gradient-to-br from-white/5 to-white/[0.02] border border-white/10 rounded-3xl p-5 backdrop-blur-sm">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center flex-shrink-0">
                  <Building2 className="w-6 h-6 text-white" />
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs text-blue-400 font-semibold">STEP 3</span>
                  </div>
                  <h3 className="text-lg font-semibold text-white mb-1">Get INR</h3>
                  <p className="text-sm text-slate-400">Withdraw to your bank account or UPI instantly</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== WHY CHOOSE US SECTION ===== */}
      <section id="features" className="px-4 py-12" data-animate>
        <div className={`max-w-sm mx-auto transition-all duration-700 delay-100 ${visibleSections['features'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-white mb-2">Why DT Orbit?</h2>
            <p className="text-slate-500 text-sm">Trusted by traders</p>
          </div>

          <div className="grid grid-cols-2 gap-3">
            {/* Feature 1 */}
            <div className="bg-gradient-to-br from-green-500/10 to-green-500/5 border border-green-500/20 rounded-3xl p-4 text-center">
              <div className="w-12 h-12 bg-green-500/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Shield className="w-6 h-6 text-green-400" />
              </div>
              <h3 className="text-sm font-semibold text-white mb-1">Manual Verified</h3>
              <p className="text-xs text-slate-500">100% secure</p>
            </div>

            {/* Feature 2 */}
            <div className="bg-gradient-to-br from-cyan-500/10 to-cyan-500/5 border border-cyan-500/20 rounded-3xl p-4 text-center">
              <div className="w-12 h-12 bg-cyan-500/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <BadgePercent className="w-6 h-6 text-cyan-400" />
              </div>
              <h3 className="text-sm font-semibold text-white mb-1">Clear Fees</h3>
              <p className="text-xs text-slate-500">No hidden charges</p>
            </div>

            {/* Feature 3 */}
            <div className="bg-gradient-to-br from-purple-500/10 to-purple-500/5 border border-purple-500/20 rounded-3xl p-4 text-center">
              <div className="w-12 h-12 bg-purple-500/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Users className="w-6 h-6 text-purple-400" />
              </div>
              <h3 className="text-sm font-semibold text-white mb-1">Referral Bonus</h3>
              <p className="text-xs text-slate-500">Earn commission</p>
            </div>

            {/* Feature 4 */}
            <div className="bg-gradient-to-br from-blue-500/10 to-blue-500/5 border border-blue-500/20 rounded-3xl p-4 text-center">
              <div className="w-12 h-12 bg-blue-500/20 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Zap className="w-6 h-6 text-blue-400" />
              </div>
              <h3 className="text-sm font-semibold text-white mb-1">Fast Payout</h3>
              <p className="text-xs text-slate-500">Quick transfers</p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== REFERRAL SECTION ===== */}
      <section id="referral" className="px-4 py-12" data-animate>
        <div className={`max-w-sm mx-auto transition-all duration-700 delay-200 ${visibleSections['referral'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="bg-gradient-to-br from-purple-500/20 via-pink-500/10 to-purple-500/5 border border-purple-500/20 rounded-3xl p-6 text-center relative overflow-hidden">
            {/* Sparkle decoration */}
            <div className="absolute top-3 right-3">
              <Sparkles className="w-5 h-5 text-yellow-400" />
            </div>
            
            <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-pink-500 rounded-3xl flex items-center justify-center mx-auto mb-4">
              <Star className="w-8 h-8 text-white" />
            </div>
            
            <h3 className="text-xl font-bold text-white mb-2">Earn with Referrals</h3>
            <p className="text-slate-400 text-sm mb-5">
              Invite friends and earn commission on every deposit they make
            </p>
            
            <Button 
              onClick={onRegister}
              className="w-full h-12 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold rounded-2xl active:scale-[0.98] transition-all"
            >
              Start Earning
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* ===== TRUST SECTION ===== */}
      <section id="trust" className="px-4 py-12" data-animate>
        <div className={`max-w-sm mx-auto transition-all duration-700 delay-300 ${visibleSections['trust'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          <div className="text-center mb-6">
            <h2 className="text-xl font-bold text-white">Trust & Security</h2>
          </div>

          <div className="space-y-3">
            <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl p-4">
              <div className="w-10 h-10 bg-green-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-white font-medium text-sm">Secure Transactions</p>
                <p className="text-slate-500 text-xs">End-to-end encrypted</p>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl p-4">
              <div className="w-10 h-10 bg-cyan-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <Lock className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <p className="text-white font-medium text-sm">Manual Approval</p>
                <p className="text-slate-500 text-xs">Human verified for safety</p>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white/5 border border-white/10 rounded-2xl p-4">
              <div className="w-10 h-10 bg-blue-500/20 rounded-xl flex items-center justify-center flex-shrink-0">
                <Bell className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-white font-medium text-sm">Real-time Updates</p>
                <p className="text-slate-500 text-xs">Track your transactions</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FOOTER ===== */}
      <footer className="px-4 py-8 pb-28 border-t border-white/5">
        <div className="max-w-sm mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-4">
            <div className="w-8 h-8 bg-gradient-to-br from-cyan-500 to-blue-600 rounded-xl flex items-center justify-center">
              <Wallet className="w-4 h-4 text-white" />
            </div>
            <span className="text-lg font-bold text-white">DT Orbit</span>
          </div>
          <p className="text-slate-500 text-xs mb-4">
            Secure P2P USDT to INR Exchange
          </p>
          <div className="flex items-center justify-center gap-4 text-xs text-slate-600">
            <a href="#" className="hover:text-slate-400 transition-colors">Terms</a>
            <span>•</span>
            <a href="#" className="hover:text-slate-400 transition-colors">Privacy</a>
            <span>•</span>
            <a href="#" className="hover:text-slate-400 transition-colors">Support</a>
          </div>
          <p className="text-slate-700 text-xs mt-4">
            © {new Date().getFullYear()} DT Orbit
          </p>
        </div>
      </footer>

      {/* ===== FIXED BOTTOM CTA BAR (Mobile Only) ===== */}
      <div className="fixed bottom-0 left-0 right-0 z-50 lg:hidden safe-area-bottom">
        <div className="bg-[#0a0e17]/95 backdrop-blur-xl border-t border-white/10 p-4">
          <div className="flex items-center gap-3 max-w-sm mx-auto">
            <Button 
              onClick={onRegister}
              className="flex-1 h-12 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-600 hover:to-blue-700 text-white font-semibold rounded-xl active:scale-[0.98] transition-all"
            >
              Create Account
            </Button>
            <Button 
              onClick={onLogin}
              variant="outline"
              className="h-12 px-5 border-white/20 text-white bg-white/5 hover:bg-white/10 rounded-xl active:scale-[0.98] transition-all"
            >
              Login
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
