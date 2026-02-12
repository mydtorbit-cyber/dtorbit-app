// ============================================
// DT Orbit - Production-Safe Service Worker
// Version: 2.0.0
// ============================================

const CACHE_VERSION = 'v2';
const CACHE_NAME = `dtorbit-${CACHE_VERSION}`;

// ============================================
// STATIC ASSETS TO CACHE (Safe to cache)
// ============================================
const STATIC_ASSETS = [
  '/offline.html',
  '/manifest.json',
  '/favicon.png',
  '/assets/logo.png',
  '/icons/icon-192.png',
  '/icons/icon-512.png'
];

// ============================================
// PATTERNS TO NEVER CACHE (Critical)
// ============================================
const NEVER_CACHE_PATTERNS = [
  /^\/api\//,                    // All API routes
  /\/api$/,                      // API base
  /auth/i,                       // Any auth-related
  /login/i,                      // Login requests
  /logout/i,                     // Logout requests
  /token/i,                      // Token requests
  /wallet/i,                     // Wallet data
  /deposit/i,                    // Deposit operations
  /withdraw/i,                   // Withdrawal operations
  /transaction/i,                // Transaction data
  /admin/i,                      // Admin routes
  /user/i,                       // User data
  /settings/i,                   // Settings
  /\.json$/,                     // JSON responses (except manifest)
];

// ============================================
// PATTERNS TO CACHE (Static assets only)
// ============================================
const CACHEABLE_PATTERNS = [
  /^\/_next\/static\//,          // Next.js static assets
  /^\/assets\//,                 // App assets
  /^\/icons\//,                  // PWA icons
  /\.(png|jpg|jpeg|gif|svg|webp|ico)$/i,  // Images
  /\.(css)$/i,                   // Stylesheets
  /\.(woff|woff2|ttf|eot)$/i,   // Fonts
];

// ============================================
// HELPER: Should this request be cached?
// ============================================
function shouldCache(url) {
  const pathname = new URL(url).pathname;
  
  // NEVER cache these patterns
  for (const pattern of NEVER_CACHE_PATTERNS) {
    if (pattern.test(pathname) || pattern.test(url)) {
      return false;
    }
  }
  
  // Only cache if matches cacheable patterns
  for (const pattern of CACHEABLE_PATTERNS) {
    if (pattern.test(pathname)) {
      return true;
    }
  }
  
  return false;
}

// ============================================
// HELPER: Should this request bypass SW?
// ============================================
function shouldBypass(request) {
  const url = new URL(request.url);
  
  // Bypass non-GET requests
  if (request.method !== 'GET') {
    return true;
  }
  
  // Bypass non-http(s) protocols
  if (!url.protocol.startsWith('http')) {
    return true;
  }
  
  // Bypass API routes - CRITICAL
  if (url.pathname.startsWith('/api')) {
    return true;
  }
  
  // Bypass WebSocket
  if (request.headers.get('upgrade') === 'websocket') {
    return true;
  }
  
  // Bypass if contains auth-related headers
  if (request.headers.get('authorization')) {
    return true;
  }
  
  return false;
}

// ============================================
// INSTALL EVENT
// ============================================
self.addEventListener('install', (event) => {
  console.log(`[SW] Installing ${CACHE_NAME}...`);
  
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => {
        console.log('[SW] Pre-caching static assets...');
        
        // Cache each asset individually to handle failures gracefully
        const cachePromises = STATIC_ASSETS.map((url) => {
          return cache.add(url).catch((error) => {
            console.warn(`[SW] Failed to cache ${url}:`, error.message);
            // Don't fail the entire install for one missing asset
            return Promise.resolve();
          });
        });
        
        return Promise.all(cachePromises);
      })
      .then(() => {
        console.log('[SW] Installation complete');
      })
      .catch((error) => {
        console.error('[SW] Installation failed:', error);
      })
  );
  
  // Activate immediately
  self.skipWaiting();
});

// ============================================
// ACTIVATE EVENT
// ============================================
self.addEventListener('activate', (event) => {
  console.log(`[SW] Activating ${CACHE_NAME}...`);
  
  event.waitUntil(
    caches.keys()
      .then((cacheNames) => {
        return Promise.all(
          cacheNames.map((cacheName) => {
            // Delete all caches that don't match current version
            if (cacheName.startsWith('dtorbit-') && cacheName !== CACHE_NAME) {
              console.log(`[SW] Deleting old cache: ${cacheName}`);
              return caches.delete(cacheName);
            }
            return Promise.resolve();
          })
        );
      })
      .then(() => {
        console.log('[SW] Activation complete - old caches cleared');
      })
  );
  
  // Take control of all clients immediately
  self.clients.claim();
});

// ============================================
// FETCH EVENT
// ============================================
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  
  // ========================================
  // BYPASS: Let these go directly to network
  // ========================================
  if (shouldBypass(request)) {
    // Don't call event.respondWith - let browser handle normally
    return;
  }
  
  // ========================================
  // NAVIGATION: Network First with offline fallback
  // ========================================
  if (request.mode === 'navigate') {
    event.respondWith(
      fetch(request)
        .then((response) => {
          // Don't cache HTML pages to ensure fresh content
          return response;
        })
        .catch(() => {
          // Offline - show offline page
          return caches.match('/offline.html')
            .then((offlineResponse) => {
              return offlineResponse || new Response('Offline', {
                status: 503,
                statusText: 'Service Unavailable'
              });
            });
        })
    );
    return;
  }
  
  // ========================================
  // STATIC ASSETS: Cache First
  // ========================================
  if (shouldCache(request.url)) {
    event.respondWith(
      caches.match(request)
        .then((cachedResponse) => {
          if (cachedResponse) {
            // Return cached version, update cache in background
            fetch(request)
              .then((networkResponse) => {
                if (networkResponse && networkResponse.ok) {
                  caches.open(CACHE_NAME)
                    .then((cache) => cache.put(request, networkResponse))
                    .catch(() => {});
                }
              })
              .catch(() => {});
            
            return cachedResponse;
          }
          
          // Not in cache, fetch and cache
          return fetch(request)
            .then((networkResponse) => {
              if (networkResponse && networkResponse.ok) {
                const responseToCache = networkResponse.clone();
                caches.open(CACHE_NAME)
                  .then((cache) => cache.put(request, responseToCache))
                  .catch(() => {});
              }
              return networkResponse;
            })
            .catch(() => {
              // Return nothing for failed static asset requests
              return new Response('', { status: 404 });
            });
        })
    );
    return;
  }
  
  // ========================================
  // EVERYTHING ELSE: Network Only
  // ========================================
  event.respondWith(
    fetch(request)
      .catch(() => {
        return new Response('', { status: 503 });
      })
  );
});

// ============================================
// MESSAGE HANDLER
// ============================================
self.addEventListener('message', (event) => {
  if (event.data === 'SKIP_WAITING') {
    self.skipWaiting();
  }
  
  if (event.data === 'CLEAR_CACHE') {
    caches.keys().then((names) => {
      names.forEach((name) => caches.delete(name));
    });
  }
});

console.log(`[SW] Service Worker loaded: ${CACHE_NAME}`);
