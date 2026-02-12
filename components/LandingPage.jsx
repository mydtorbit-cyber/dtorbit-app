'use client';

import { useState, useEffect, useRef } from 'react';
import { 
  Wallet, ArrowRight, Shield, Users, BadgePercent,
  ArrowDownToLine, Repeat, Building2, 
  CheckCircle2, TrendingUp, Zap, Lock, Bell,
  Star, Sparkles, MessageCircle
} from 'lucide-react';

export default function LandingPage({ onLogin, onRegister }) {
  const [usdtRate, setUsdtRate] = useState(0);
  const [rateLoading, setRateLoading] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [visibleSections, setVisibleSections] = useState({});
  const [telegramUsername, setTelegramUsername] = useState('');

  useEffect(() => {
    setMounted(true);
    fetchSettings();
    setupObserver();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await fetch('/api/settings');
      if (response.ok) {
        const data = await response.json();
        setUsdtRate(data.settings?.usdtBuyRate || 0);
        setTelegramUsername(data.settings?.support?.telegramUsername || '');
      }
    } catch (error) {
      console.error('Failed to fetch settings');
    } finally {
      setRateLoading(false);
    }
  };

  const setupObserver = () => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setVisibleSections((prev) => ({ ...prev, [entry.target.id]: true }));
          }
        });
      },
      { threshold: 0.1 }
    );
    setTimeout(() => {
      document.querySelectorAll('[data-animate]').forEach((el) => observer.observe(el));
    }, 100);
  };

  return (
    <div className="min-h-screen bg-[#050810] overflow-x-hidden">
      {/* ===== HERO SECTION - FULL SCREEN APP STYLE ===== */}
      <section className="h-screen relative flex flex-col">
        {/* Gradient Background */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#050810] via-[#0a1020] to-[#0d1525]"></div>
        
        {/* Glow Effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[400px] bg-cyan-500/8 rounded-full blur-[120px]"></div>
          <div className="absolute bottom-1/3 left-1/2 -translate-x-1/2 w-[400px] h-[300px] bg-blue-500/6 rounded-full blur-[100px]"></div>
        </div>

        {/* Minimal App Header */}
        <header className="relative z-10 safe-area-top">
          <div className="flex items-center justify-between px-5 py-4">
            <div className="flex items-center gap-2.5">
              <img 
                src="/assets/logo.png" 
                alt="DT Orbit" 
                className="h-9 w-auto"
              />
            </div>
            <button 
              onClick={onLogin}
              className="text-sm text-slate-400 hover:text-white transition-colors font-medium"
            >
              Login
            </button>
          </div>
        </header>

        {/* Hero Content - Centered */}
        <div className="flex-1 flex flex-col items-center justify-center px-6 relative z-10">
          {/* Live Badge */}
          <div className={`
            flex items-center gap-2 bg-green-500/10 border border-green-500/20 
            rounded-full px-4 py-2 mb-8
            transition-all duration-700 delay-100
            ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
          `}>
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-green-400"></span>
            </span>
            <span className="text-green-400 text-sm font-medium">Live Exchange</span>
          </div>

          {/* Main Headline - Stacked Two Line */}
          <div className={`
            text-center mb-6
            transition-all duration-700 delay-200
            ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}
          `}>
            <h1 className="text-[2.75rem] sm:text-6xl font-black text-white leading-[1.1] tracking-tight">
              SELL USDT
            </h1>
            <h1 className="text-[2.75rem] sm:text-6xl font-black leading-[1.1] tracking-tight bg-gradient-to-r from-cyan-400 via-blue-400 to-cyan-300 bg-clip-text text-transparent">
              GET INSTANT INR
            </h1>
          </div>

          {/* Subheading */}
          <p className={`
            text-slate-500 text-base tracking-wider mb-10
            transition-all duration-700 delay-300
            ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
          `}>
            Secure • Fast • Transparent
          </p>

          {/* Live Rate Pill */}
          <div className={`
            bg-white/5 backdrop-blur-sm border border-white/10 
            rounded-2xl px-6 py-4 mb-10
            transition-all duration-700 delay-400
            ${mounted ? 'opacity-100 translate-y-0 scale-100' : 'opacity-0 translate-y-4 scale-95'}
          `}>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-green-400" />
                <span className="text-slate-500 text-sm">Rate:</span>
              </div>
              {rateLoading ? (
                <div className="h-7 w-20 bg-slate-700/50 animate-pulse rounded"></div>
              ) : (
                <span className="text-2xl font-bold text-white">₹{usdtRate}</span>
              )}
              <span className="text-slate-500 text-sm">/USDT</span>
            </div>
          </div>

          {/* CTA Buttons */}
          <div className={`
            w-full max-w-xs space-y-3
            transition-all duration-700 delay-500
            ${mounted ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}
          `}>
            {/* Primary CTA - Pill Shape */}
            <button 
              onClick={onRegister}
              className="
                w-full h-14 bg-gradient-to-r from-cyan-500 to-blue-500 
                text-white text-lg font-semibold
                rounded-full shadow-lg shadow-cyan-500/30
                flex items-center justify-center gap-2
                active:scale-[0.97] hover:shadow-cyan-500/40 
                transition-all duration-200
              "
            >
              Start Selling Now
              <ArrowRight className="w-5 h-5" />
            </button>

            {/* Secondary CTA */}
            <button 
              onClick={onLogin}
              className="
                w-full h-12 bg-white/5 border border-white/10
                text-slate-300 text-base font-medium
                rounded-full
                flex items-center justify-center
                active:scale-[0.97] hover:bg-white/10
                transition-all duration-200
              "
            >
              Login to Account
            </button>
          </div>
        </div>

        {/* Trust Indicators - Bottom */}
        <div className={`
          relative z-10 pb-24 md:pb-8
          transition-all duration-700 delay-600
          ${mounted ? 'opacity-100' : 'opacity-0'}
        `}>
          <div className="flex items-center justify-center gap-6 text-xs text-slate-600">
            <div className="flex items-center gap-1.5">
              <Shield className="w-3.5 h-3.5" />
              <span>Secure</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5" />
              <span>Fast</span>
            </div>
            <div className="flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Verified</span>
            </div>
          </div>
        </div>
      </section>

      {/* ===== HOW IT WORKS ===== */}
      <section id="how-it-works" className="px-5 py-14 bg-[#080d18]" data-animate>
        <div className={`
          max-w-md mx-auto
          transition-all duration-700
          ${visibleSections['how-it-works'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}
        `}>
          <h2 className="text-xl font-bold text-white text-center mb-2">How It Works</h2>
          <p className="text-slate-500 text-sm text-center mb-8">Simple 3-step process</p>

          <div className="space-y-4">
            {/* Step 1 */}
            <div className="flex items-center gap-4 bg-gradient-to-r from-cyan-500/10 to-transparent border border-cyan-500/20 rounded-2xl p-4">
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-500 to-cyan-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-cyan-500/20">
                <ArrowDownToLine className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-white font-semibold">Deposit USDT</p>
                <p className="text-slate-500 text-sm">TRC20 or BEP20 network</p>
              </div>
            </div>

            {/* Step 2 */}
            <div className="flex items-center gap-4 bg-gradient-to-r from-green-500/10 to-transparent border border-green-500/20 rounded-2xl p-4">
              <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-green-500/20">
                <Repeat className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-white font-semibold">We Convert</p>
                <p className="text-slate-500 text-sm">At live market rate</p>
              </div>
            </div>

            {/* Step 3 */}
            <div className="flex items-center gap-4 bg-gradient-to-r from-blue-500/10 to-transparent border border-blue-500/20 rounded-2xl p-4">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/20">
                <Building2 className="w-6 h-6 text-white" />
              </div>
              <div>
                <p className="text-white font-semibold">Get INR</p>
                <p className="text-slate-500 text-sm">Direct to bank or UPI</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== FEATURES ===== */}
      <section id="features" className="px-5 py-14" data-animate>
        <div className={`
          max-w-md mx-auto
          transition-all duration-700 delay-100
          ${visibleSections['features'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}
        `}>
          <h2 className="text-xl font-bold text-white text-center mb-8">Why DT Orbit?</h2>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-green-500/5 border border-green-500/20 rounded-2xl p-4 text-center">
              <div className="w-11 h-11 bg-green-500/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Shield className="w-5 h-5 text-green-400" />
              </div>
              <p className="text-white font-medium text-sm">Secure</p>
              <p className="text-slate-600 text-xs mt-1">Manual verified</p>
            </div>

            <div className="bg-cyan-500/5 border border-cyan-500/20 rounded-2xl p-4 text-center">
              <div className="w-11 h-11 bg-cyan-500/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                <BadgePercent className="w-5 h-5 text-cyan-400" />
              </div>
              <p className="text-white font-medium text-sm">Transparent</p>
              <p className="text-slate-600 text-xs mt-1">Clear fees</p>
            </div>

            <div className="bg-purple-500/5 border border-purple-500/20 rounded-2xl p-4 text-center">
              <div className="w-11 h-11 bg-purple-500/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Users className="w-5 h-5 text-purple-400" />
              </div>
              <p className="text-white font-medium text-sm">Referral</p>
              <p className="text-slate-600 text-xs mt-1">Earn bonus</p>
            </div>

            <div className="bg-blue-500/5 border border-blue-500/20 rounded-2xl p-4 text-center">
              <div className="w-11 h-11 bg-blue-500/10 rounded-xl flex items-center justify-center mx-auto mb-3">
                <Zap className="w-5 h-5 text-blue-400" />
              </div>
              <p className="text-white font-medium text-sm">Fast</p>
              <p className="text-slate-600 text-xs mt-1">Quick payout</p>
            </div>
          </div>
        </div>
      </section>

      {/* ===== REFERRAL CTA ===== */}
      <section id="referral" className="px-5 py-14 bg-[#080d18]" data-animate>
        <div className={`
          max-w-md mx-auto
          transition-all duration-700 delay-150
          ${visibleSections['referral'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}
        `}>
          <div className="bg-gradient-to-br from-purple-500/10 via-pink-500/5 to-transparent border border-purple-500/20 rounded-3xl p-6 text-center relative overflow-hidden">
            <div className="absolute top-4 right-4">
              <Sparkles className="w-5 h-5 text-yellow-400/60" />
            </div>
            
            <div className="w-14 h-14 bg-gradient-to-br from-purple-500 to-pink-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-purple-500/30">
              <Star className="w-7 h-7 text-white" />
            </div>
            
            <h3 className="text-xl font-bold text-white mb-2">Earn with Referrals</h3>
            <p className="text-slate-500 text-sm mb-5">
              Invite friends & earn on every deposit
            </p>
            
            <button 
              onClick={onRegister}
              className="
                w-full h-12 bg-gradient-to-r from-purple-500 to-pink-500 
                text-white font-semibold rounded-full
                flex items-center justify-center gap-2
                active:scale-[0.97] transition-all
                shadow-lg shadow-purple-500/20
              "
            >
              Start Earning
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>

      {/* ===== TRUST SECTION ===== */}
      <section id="trust" className="px-5 py-14" data-animate>
        <div className={`
          max-w-md mx-auto
          transition-all duration-700 delay-200
          ${visibleSections['trust'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}
        `}>
          <h2 className="text-lg font-bold text-white text-center mb-6">Trust & Security</h2>

          <div className="space-y-3">
            <div className="flex items-center gap-4 bg-white/[0.02] border border-white/5 rounded-2xl p-4">
              <div className="w-10 h-10 bg-green-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <CheckCircle2 className="w-5 h-5 text-green-400" />
              </div>
              <div>
                <p className="text-white font-medium text-sm">Secure Transactions</p>
                <p className="text-slate-600 text-xs">End-to-end encrypted</p>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white/[0.02] border border-white/5 rounded-2xl p-4">
              <div className="w-10 h-10 bg-cyan-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <Lock className="w-5 h-5 text-cyan-400" />
              </div>
              <div>
                <p className="text-white font-medium text-sm">Manual Approval</p>
                <p className="text-slate-600 text-xs">Human verified</p>
              </div>
            </div>

            <div className="flex items-center gap-4 bg-white/[0.02] border border-white/5 rounded-2xl p-4">
              <div className="w-10 h-10 bg-blue-500/10 rounded-xl flex items-center justify-center flex-shrink-0">
                <Bell className="w-5 h-5 text-blue-400" />
              </div>
              <div>
                <p className="text-white font-medium text-sm">Real-time Updates</p>
                <p className="text-slate-600 text-xs">Track everything</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===== CONTACT SUPPORT SECTION ===== */}
      {telegramUsername && (
        <section id="contact" className="px-5 py-14 bg-[#080d18]" data-animate>
          <div className={`
            max-w-md mx-auto
            transition-all duration-700 delay-250
            ${visibleSections['contact'] ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}
          `}>
            <div className="bg-gradient-to-br from-blue-500/10 via-cyan-500/5 to-transparent border border-blue-500/20 rounded-3xl p-6 text-center">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg shadow-blue-500/30">
                <MessageCircle className="w-7 h-7 text-white" />
              </div>
              
              <h3 className="text-xl font-bold text-white mb-2">Need Help?</h3>
              <p className="text-slate-500 text-sm mb-5">
                Contact us on Telegram for instant support
              </p>
              
              <a 
                href={`https://t.me/${telegramUsername}`}
                target="_blank"
                rel="noopener noreferrer"
                className="
                  w-full h-12 bg-[#0088cc] hover:bg-[#0077b5]
                  text-white font-semibold rounded-full
                  flex items-center justify-center gap-3
                  active:scale-[0.97] transition-all
                  shadow-lg shadow-blue-500/20
                "
              >
                <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm4.64 6.8c-.15 1.58-.8 5.42-1.13 7.19-.14.75-.42 1-.68 1.03-.58.05-1.02-.38-1.58-.75-.88-.58-1.38-.94-2.23-1.5-.99-.65-.35-1.01.22-1.59.15-.15 2.71-2.48 2.76-2.69a.2.2 0 00-.05-.18c-.06-.05-.14-.03-.21-.02-.09.02-1.49.95-4.22 2.79-.4.27-.76.41-1.08.4-.36-.01-1.04-.2-1.55-.37-.63-.2-1.12-.31-1.08-.66.02-.18.27-.36.74-.55 2.92-1.27 4.86-2.11 5.83-2.51 2.78-1.16 3.35-1.36 3.73-1.36.08 0 .27.02.39.12.1.08.13.19.14.27-.01.06.01.24 0 .38z"/>
                </svg>
                @{telegramUsername}
              </a>
            </div>
          </div>
        </section>
      )}

      {/* ===== FOOTER ===== */}
      <footer className="px-5 py-8 pb-28 md:pb-8 border-t border-white/5 bg-[#050810]">
        <div className="max-w-md mx-auto text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <img 
              src="/assets/logo.png" 
              alt="DT Orbit" 
              className="h-8 w-auto"
            />
          </div>
          <p className="text-slate-600 text-xs mb-4">Secure P2P USDT Exchange</p>
          <div className="flex items-center justify-center gap-4 text-xs text-slate-700">
            <a href="#" className="hover:text-slate-500 transition-colors">Terms</a>
            <span>•</span>
            <a href="#" className="hover:text-slate-500 transition-colors">Privacy</a>
            <span>•</span>
            <a href="#" className="hover:text-slate-500 transition-colors">Support</a>
          </div>
          <p className="text-slate-800 text-xs mt-4">© {new Date().getFullYear()} DT Orbit</p>
        </div>
      </footer>

      {/* ===== FIXED BOTTOM CTA - MOBILE ONLY ===== */}
      <div className="fixed bottom-0 left-0 right-0 z-50 md:hidden safe-area-bottom">
        <div className="bg-[#050810]/95 backdrop-blur-xl border-t border-white/5 p-4">
          <button 
            onClick={onRegister}
            className="
              w-full h-[52px] bg-gradient-to-r from-cyan-500 to-blue-500 
              text-white text-base font-semibold
              rounded-full shadow-lg shadow-cyan-500/20
              flex items-center justify-center gap-2
              active:scale-[0.97] transition-all
            "
          >
            Create Account
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </div>
    </div>
  );
}
