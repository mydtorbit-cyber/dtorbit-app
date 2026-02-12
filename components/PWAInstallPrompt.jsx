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

    // Register service worker with production-safe configuration
    const registerServiceWorker = async () => {
      if (!('serviceWorker' in navigator)) {
        console.log('[PWA] Service workers not supported');
        return;
      }

      try {
        // First, clear any old/broken service workers
        const existingRegistrations = await navigator.serviceWorker.getRegistrations();
        for (const registration of existingRegistrations) {
          // Check if it's an old version
          if (registration.active) {
            const swUrl = registration.active.scriptURL;
            if (swUrl && !swUrl.includes('dtorbit-v2')) {
              console.log('[PWA] Removing old service worker');
              await registration.unregister();
            }
          }
        }

        // Register new service worker
        const registration = await navigator.serviceWorker.register('/sw.js', {
          scope: '/',
          updateViaCache: 'none'
        });

        console.log('[PWA] Service worker registered:', registration.scope);

        // Handle updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (newWorker) {
            newWorker.addEventListener('statechange', () => {
              if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
                console.log('[PWA] New version available');
                // Optionally notify user about update
              }
            });
          }
        });

      } catch (error) {
        // Log error but don't break the app
        console.warn('[PWA] Service worker registration failed:', error.message);
        // App continues to work without SW
      }
    };

    // Register after page is fully loaded
    if (document.readyState === 'complete') {
      registerServiceWorker();
    } else {
      window.addEventListener('load', registerServiceWorker, { once: true });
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
