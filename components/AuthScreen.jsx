'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';
import { ArrowRight, ArrowLeft, Wallet, Eye, EyeOff, Loader2, Shield, Zap, Gift } from 'lucide-react';

export default function AuthScreen({ onLoginSuccess, initialMode = 'login', onBack }) {
  const [isSignup, setIsSignup] = useState(initialMode === 'register');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [referralCode, setReferralCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  // Update mode when initialMode changes
  useEffect(() => {
    setIsSignup(initialMode === 'register');
  }, [initialMode]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const endpoint = isSignup ? '/api/auth/signup' : '/api/auth/login';
      const payload = isSignup 
        ? { email, password, referralCode: referralCode.trim().toUpperCase() || undefined }
        : { email, password };
      
      const response = await fetch(endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem('token', data.token);
        toast.success(isSignup ? 'Account created successfully!' : 'Logged in successfully!');
        onLoginSuccess();
      } else {
        toast.error(data.error || 'Authentication failed');
      }
    } catch (error) {
      toast.error('Something went wrong');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-slate-900 to-slate-800 flex flex-col items-center justify-center p-4 safe-area-top safe-area-bottom">
      {/* Background decoration */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[600px] bg-gradient-to-br from-cyan-500/10 to-blue-500/10 rounded-full blur-3xl -mt-64"></div>
        <div className="absolute bottom-0 right-0 w-[400px] h-[400px] bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-full blur-3xl -mb-32 -mr-32"></div>
      </div>

      {/* Back Button - Only show if onBack is provided */}
      {onBack && (
        <button
          onClick={onBack}
          className="absolute top-4 left-4 z-20 flex items-center gap-2 text-slate-400 hover:text-white transition-colors p-2 rounded-xl hover:bg-slate-800/50"
        >
          <ArrowLeft className="w-5 h-5" />
          <span className="hidden sm:inline">Back to Home</span>
        </button>
      )}

      <div className="w-full max-w-md relative z-10">
        {/* Logo Section */}
        <div className="text-center mb-8 animate-fadeIn">
          <div className="flex items-center justify-center mb-4">
            <div className="bg-gradient-to-r from-cyan-500 to-blue-500 p-4 rounded-2xl shadow-lg shadow-cyan-500/30">
              <Wallet className="w-10 h-10 text-white" />
            </div>
          </div>
          <h1 className="text-3xl md:text-4xl font-bold text-white mb-2 gradient-text">
            DT Orbit
          </h1>
          <p className="text-slate-400 text-sm md:text-base">Secure P2P USDT Exchange</p>
        </div>

        {/* Features - Mobile Only */}
        <div className="flex justify-center gap-4 mb-6 md:hidden">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Shield className="w-4 h-4 text-green-400" />
            <span>Secure</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Zap className="w-4 h-4 text-yellow-400" />
            <span>Fast</span>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <Wallet className="w-4 h-4 text-cyan-400" />
            <span>Easy</span>
          </div>
        </div>

        {/* Auth Card */}
        <Card className="bg-slate-900/70 border-slate-800 backdrop-blur-xl animate-slideUp">
          <CardHeader className="pb-2">
            <CardTitle className="text-white text-xl">
              {isSignup ? 'Create Account' : 'Welcome Back'}
            </CardTitle>
            <CardDescription className="text-slate-400 text-sm">
              {isSignup ? 'Sign up to start trading USDT' : 'Login to your account'}
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label className="text-slate-300 text-sm">Email</Label>
                <Input
                  type="email"
                  placeholder="your@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                  autoComplete="email"
                  className="bg-slate-800 border-slate-700 text-white h-12 text-base rounded-xl focus:border-cyan-500 focus:ring-cyan-500"
                />
              </div>
              <div>
                <Label className="text-slate-300 text-sm">Password</Label>
                <div className="relative">
                  <Input
                    type={showPassword ? 'text' : 'password'}
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                    autoComplete={isSignup ? 'new-password' : 'current-password'}
                    className="bg-slate-800 border-slate-700 text-white pr-12 h-12 text-base rounded-xl focus:border-cyan-500 focus:ring-cyan-500"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white p-1 touch-target"
                  >
                    {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
              </div>
              
              {/* Referral Code - Only show during signup */}
              {isSignup && (
                <div>
                  <Label className="text-slate-300 text-sm flex items-center gap-2">
                    <Gift className="w-4 h-4 text-green-400" />
                    Referral Code (Optional)
                  </Label>
                  <Input
                    type="text"
                    placeholder="Enter referral code e.g. DTOABC123"
                    value={referralCode}
                    onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                    maxLength={9}
                    autoComplete="off"
                    className="bg-slate-800 border-slate-700 text-white h-12 text-base rounded-xl focus:border-green-500 focus:ring-green-500 uppercase tracking-wider"
                  />
                  <p className="text-xs text-slate-500 mt-1">Have a friend's code? Get bonus on their deposits!</p>
                </div>
              )}
              
              <Button
                type="submit"
                disabled={loading}
                className="w-full bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 h-12 text-base font-semibold rounded-xl touch-target"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Please wait...
                  </>
                ) : (
                  <>
                    {isSignup ? 'Create Account' : 'Login'}
                    <ArrowRight className="ml-2 w-5 h-5" />
                  </>
                )}
              </Button>
            </form>
            
            {/* Divider */}
            <div className="relative my-6">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-700"></div>
              </div>
              <div className="relative flex justify-center">
                <span className="px-4 text-xs text-slate-500 bg-slate-900">or</span>
              </div>
            </div>
            
            {/* Toggle Auth Mode */}
            <button
              onClick={() => setIsSignup(!isSignup)}
              className="w-full py-3 border border-slate-700 rounded-xl text-slate-300 hover:bg-slate-800 transition-colors font-medium touch-target"
            >
              {isSignup ? 'Already have an account? Login' : "Don't have an account? Sign up"}
            </button>
          </CardContent>
        </Card>

        {/* Footer */}
        <p className="text-center text-slate-500 text-xs mt-6">
          By continuing, you agree to our Terms & Privacy Policy
        </p>
      </div>
    </div>
  );
}
