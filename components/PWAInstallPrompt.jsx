'use client';

import { useState, useEffect } from 'react';
import { Download, X, Smartphone } from 'lucide-react';

export default function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [showIOSInstructions, setShowIOSInstructions] = useState(false);

  useEffect(() => {
    // Check if already installed
    if (window.matchMedia('(display-mode: standalone)').matches) {
      setIsInstalled(true);
      return;
    }

    // Check if iOS
    const isIOSDevice = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
    setIsIOS(isIOSDevice);

    // Register service worker with error handling
    if ('serviceWorker' in navigator && typeof window !== 'undefined') {
      // Delay registration to not block initial page load
      const registerSW = async () => {
        try {
          const registration = await navigator.serviceWorker.register('/sw.js', {
            scope: '/',
            updateViaCache: 'none' // Don't cache the SW itself
          });
          console.log('[PWA] SW registered:', registration.scope);
          
          // Check for updates
          registration.addEventListener('updatefound', () => {
            console.log('[PWA] New SW version found');
          });
        } catch (error) {
          // SW registration failed - log but don't break the app
          console.warn('[PWA] SW registration failed (non-critical):', error.message);
          // App will continue to work without SW
        }
      };
      
      // Register after page load to improve initial performance
      if (document.readyState === 'complete') {
        registerSW();
      } else {
        window.addEventListener('load', registerSW);
      }
    }

    // Listen for beforeinstallprompt
    const handleBeforeInstall = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      // Show prompt after a delay
      setTimeout(() => setShowPrompt(true), 3000);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstall);

    // Listen for app installed
    window.addEventListener('appinstalled', () => {
      setIsInstalled(true);
      setShowPrompt(false);
      setDeferredPrompt(null);
    });

    // Show iOS instructions after delay if on iOS
    if (isIOSDevice) {
      setTimeout(() => {
        const hasSeenPrompt = localStorage.getItem('pwa-ios-prompt-seen');
        if (!hasSeenPrompt) {
          setShowIOSInstructions(true);
        }
      }, 5000);
    }

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstall);
    };
  }, []);

  const handleInstallClick = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      setIsInstalled(true);
    }
    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  const dismissPrompt = () => {
    setShowPrompt(false);
    setShowIOSInstructions(false);
    localStorage.setItem('pwa-ios-prompt-seen', 'true');
  };

  if (isInstalled) return null;

  // iOS Instructions
  if (isIOS && showIOSInstructions) {
    return (
      <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-end justify-center p-4 animate-fadeIn">
        <div className="bg-slate-900 rounded-2xl p-6 w-full max-w-sm border border-slate-700 animate-slideUp">
          <div className="flex justify-between items-start mb-4">
            <div className="bg-gradient-to-r from-cyan-500 to-blue-500 p-3 rounded-xl">
              <Smartphone className="w-6 h-6 text-white" />
            </div>
            <button
              onClick={dismissPrompt}
              className="p-2 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <h3 className="text-xl font-bold text-white mb-2">Install DT Orbit</h3>
          <p className="text-slate-400 text-sm mb-4">
            Install this app on your iPhone for the best experience.
          </p>
          
          <div className="bg-slate-800 rounded-xl p-4 space-y-3 text-sm">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-slate-700 rounded-lg flex items-center justify-center text-white font-bold">1</div>
              <p className="text-slate-300">Tap the <span className="text-cyan-400">Share</span> button below</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-slate-700 rounded-lg flex items-center justify-center text-white font-bold">2</div>
              <p className="text-slate-300">Scroll and tap <span className="text-cyan-400">"Add to Home Screen"</span></p>
            </div>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-slate-700 rounded-lg flex items-center justify-center text-white font-bold">3</div>
              <p className="text-slate-300">Tap <span className="text-cyan-400">"Add"</span> to install</p>
            </div>
          </div>

          <button
            onClick={dismissPrompt}
            className="w-full mt-4 py-3 bg-slate-800 text-slate-300 rounded-xl font-medium hover:bg-slate-700 transition-colors"
          >
            Maybe Later
          </button>
        </div>
      </div>
    );
  }

  // Android/Desktop Install Prompt
  if (showPrompt && deferredPrompt) {
    return (
      <div className="fixed bottom-20 left-4 right-4 z-50 animate-slideUp md:left-auto md:right-4 md:max-w-sm">
        <div className="bg-slate-900 rounded-2xl p-4 border border-slate-700 shadow-2xl">
          <div className="flex items-start gap-4">
            <div className="bg-gradient-to-r from-cyan-500 to-blue-500 p-3 rounded-xl shrink-0">
              <Download className="w-6 h-6 text-white" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-white font-bold mb-1">Install DT Orbit</h3>
              <p className="text-slate-400 text-sm mb-3">
                Add to home screen for quick access & better experience
              </p>
              <div className="flex gap-2">
                <button
                  onClick={handleInstallClick}
                  className="flex-1 py-2.5 bg-gradient-to-r from-cyan-500 to-blue-500 text-white rounded-xl font-medium text-sm hover:opacity-90 transition-opacity"
                >
                  Install Now
                </button>
                <button
                  onClick={dismissPrompt}
                  className="px-4 py-2.5 bg-slate-800 text-slate-300 rounded-xl font-medium text-sm hover:bg-slate-700 transition-colors"
                >
                  Later
                </button>
              </div>
            </div>
            <button
              onClick={dismissPrompt}
              className="p-1 text-slate-500 hover:text-white transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
