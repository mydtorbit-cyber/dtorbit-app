// Service Worker DISABLED for production stability
// This SW immediately unregisters itself

self.addEventListener('install', () => {
  console.log('[SW] Disabled - skipping install');
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  console.log('[SW] Disabled - unregistering');
  event.waitUntil(
    self.registration.unregister().then(() => {
      console.log('[SW] Successfully unregistered');
    })
  );
});

// Don't intercept any requests
self.addEventListener('fetch', () => {
  // Do nothing - let all requests pass through normally
});
