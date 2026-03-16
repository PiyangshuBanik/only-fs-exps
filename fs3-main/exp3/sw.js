// Advanced Service Worker with Workbox
// Implements sophisticated caching strategies for different resource types

// Import Workbox from CDN
importScripts('https://storage.googleapis.com/workbox-cdn/releases/7.0.0/workbox-sw.js');

console.log('[SW Workbox] Loading Workbox Service Worker...');

if (workbox) {
  console.log('[SW Workbox] Workbox loaded successfully! 🎉');
  
  // Configure Workbox
  workbox.setConfig({ debug: false });
  
  // Set default cache names with versioning
  workbox.core.setCacheNameDetails({
    prefix: 'pwa-demo',
    suffix: 'v1',
    precache: 'precache',
    runtime: 'runtime'
  });
  
  // Enable navigation preload for faster page loads
  workbox.navigationPreload.enable();
  
  // Clean up old caches automatically
  workbox.core.clientsClaim();
  
  // Skip waiting to activate new service worker immediately
  workbox.core.skipWaiting();
  
  // ========================================
  // PART A: Precaching Static Assets
  // ========================================
  
  // Precache critical static assets
  const PRECACHE_ASSETS = [
    { url: '/', revision: '1.0.0' },
    { url: '/index.html', revision: '1.0.0' },
    { url: '/manifest.json', revision: '1.0.0' },
    { url: '/css/style.css', revision: '1.0.0' },
    { url: '/js/app.js', revision: '1.0.0' },
    { url: '/js/router.js', revision: '1.0.0' },
    { url: '/js/api.js', revision: '1.0.0' },
    { url: '/js/db.js', revision: '1.0.0' },
    { url: '/icons/icon-192x192.png', revision: '1.0.0' },
    { url: '/icons/icon-512x512.png', revision: '1.0.0' }
  ];
  
  workbox.precaching.precacheAndRoute(PRECACHE_ASSETS);
  console.log('[SW Workbox] Precached assets:', PRECACHE_ASSETS.length);
  
  // ========================================
  // PART B: Runtime Caching Strategies
  // ========================================
  
  // 1. HTML Pages - Network First (always try to get fresh content)
  workbox.routing.registerRoute(
    ({ request }) => request.destination === 'document',
    new workbox.strategies.NetworkFirst({
      cacheName: 'pwa-demo-html-v1',
      plugins: [
        new workbox.expiration.ExpirationPlugin({
          maxEntries: 50,
          maxAgeSeconds: 30 * 24 * 60 * 60, // 30 days
        }),
        new workbox.cacheableResponse.CacheableResponsePlugin({
          statuses: [0, 200]
        })
      ]
    })
  );
  
  // 2. CSS & JavaScript - Stale While Revalidate (fast loading with background updates)
  workbox.routing.registerRoute(
    ({ request }) => 
      request.destination === 'style' || 
      request.destination === 'script',
    new workbox.strategies.StaleWhileRevalidate({
      cacheName: 'pwa-demo-assets-v1',
      plugins: [
        new workbox.expiration.ExpirationPlugin({
          maxEntries: 60,
          maxAgeSeconds: 30 * 24 * 60 * 60, // 30 days
        })
      ]
    })
  );
  
  // 3. Images - Cache First (images rarely change)
  workbox.routing.registerRoute(
    ({ request }) => request.destination === 'image',
    new workbox.strategies.CacheFirst({
      cacheName: 'pwa-demo-images-v1',
      plugins: [
        new workbox.expiration.ExpirationPlugin({
          maxEntries: 100,
          maxAgeSeconds: 60 * 24 * 60 * 60, // 60 days
        }),
        new workbox.cacheableResponse.CacheableResponsePlugin({
          statuses: [0, 200]
        })
      ]
    })
  );
  
  // 4. Fonts - Cache First with long expiration
  workbox.routing.registerRoute(
    ({ request }) => request.destination === 'font',
    new workbox.strategies.CacheFirst({
      cacheName: 'pwa-demo-fonts-v1',
      plugins: [
        new workbox.expiration.ExpirationPlugin({
          maxEntries: 30,
          maxAgeSeconds: 365 * 24 * 60 * 60, // 1 year
        }),
        new workbox.cacheableResponse.CacheableResponsePlugin({
          statuses: [0, 200]
        })
      ]
    })
  );
  
  // ========================================
  // PART C: Advanced API Response Caching
  // ========================================
  
  // Mock API Routes - Network First with fallback to cache
  // This ensures fresh data when online, cached data when offline
  workbox.routing.registerRoute(
    ({ url }) => url.pathname.startsWith('/api/'),
    new workbox.strategies.NetworkFirst({
      cacheName: 'pwa-demo-api-v1',
      networkTimeoutSeconds: 5, // Fallback to cache after 5 seconds
      plugins: [
        new workbox.expiration.ExpirationPlugin({
          maxEntries: 100,
          maxAgeSeconds: 24 * 60 * 60, // 24 hours
        }),
        new workbox.cacheableResponse.CacheableResponsePlugin({
          statuses: [0, 200]
        }),
        // Custom plugin for API response handling
        {
          cacheWillUpdate: async ({ request, response }) => {
            // Only cache successful API responses
            if (response && response.status === 200) {
              console.log('[SW Workbox] Caching API response:', request.url);
              return response;
            }
            return null;
          },
          cachedResponseWillBeUsed: async ({ cacheName, request, cachedResponse }) => {
            if (cachedResponse) {
              console.log('[SW Workbox] Serving cached API response:', request.url);
            }
            return cachedResponse;
          }
        }
      ]
    })
  );
  
  // Google Fonts - Stale While Revalidate
  workbox.routing.registerRoute(
    ({ url }) => url.origin === 'https://fonts.googleapis.com' ||
                 url.origin === 'https://fonts.gstatic.com',
    new workbox.strategies.StaleWhileRevalidate({
      cacheName: 'pwa-demo-google-fonts-v1',
      plugins: [
        new workbox.expiration.ExpirationPlugin({
          maxEntries: 30,
          maxAgeSeconds: 365 * 24 * 60 * 60, // 1 year
        })
      ]
    })
  );
  
  // CDN Resources (Font Awesome, etc.) - Cache First
  workbox.routing.registerRoute(
    ({ url }) => url.origin === 'https://cdn.jsdelivr.net' ||
                 url.origin === 'https://cdnjs.cloudflare.com',
    new workbox.strategies.CacheFirst({
      cacheName: 'pwa-demo-cdn-v1',
      plugins: [
        new workbox.expiration.ExpirationPlugin({
          maxEntries: 50,
          maxAgeSeconds: 365 * 24 * 60 * 60, // 1 year
        })
      ]
    })
  );
  
  // ========================================
  // Background Sync for Offline Operations
  // ========================================
  
  // Queue failed POST/PUT/DELETE requests for retry when online
  const bgSyncPlugin = new workbox.backgroundSync.BackgroundSyncPlugin('apiQueue', {
    maxRetentionTime: 24 * 60 // Retry for up to 24 hours
  });
  
  workbox.routing.registerRoute(
    ({ url, request }) => 
      url.pathname.startsWith('/api/') && 
      ['POST', 'PUT', 'DELETE', 'PATCH'].includes(request.method),
    new workbox.strategies.NetworkOnly({
      plugins: [bgSyncPlugin]
    }),
    'POST' // Also match PUT, DELETE, PATCH
  );
  
  // ========================================
  // Offline Fallback Page
  // ========================================
  
  // Catch navigation requests and serve cached page or fallback
  workbox.routing.setCatchHandler(({ event }) => {
    if (event.request.destination === 'document') {
      return caches.match('/index.html');
    }
    return Response.error();
  });
  
  // ========================================
  // Message Handlers
  // ========================================
  
  // Handle messages from clients
  self.addEventListener('message', (event) => {
    console.log('[SW Workbox] Message received:', event.data);
    
    if (event.data && event.data.type === 'SKIP_WAITING') {
      self.skipWaiting();
    }
    
    if (event.data && event.data.type === 'CACHE_NEW_ROUTE') {
      // Cache a new route dynamically
      const { url } = event.data;
      if (url) {
        caches.open('pwa-demo-runtime-v1').then(cache => {
          cache.add(url).then(() => {
            console.log('[SW Workbox] Cached new route:', url);
          });
        });
      }
    }
    
    if (event.data && event.data.type === 'CLEAR_CACHE') {
      // Clear all caches
      caches.keys().then(cacheNames => {
        return Promise.all(
          cacheNames.map(cacheName => {
            console.log('[SW Workbox] Deleting cache:', cacheName);
            return caches.delete(cacheName);
          })
        );
      }).then(() => {
        console.log('[SW Workbox] All caches cleared');
        event.ports[0].postMessage({ success: true });
      });
    }
  });
  
  // ========================================
  // Advanced Features
  // ========================================
  
  // Warm up runtime cache with important routes
  self.addEventListener('install', (event) => {
    const urlsToCache = [
      '/',
      '/about',
      '/products'
    ];
    
    event.waitUntil(
      caches.open('pwa-demo-runtime-v1')
        .then(cache => cache.addAll(urlsToCache))
        .then(() => console.log('[SW Workbox] Runtime cache warmed up'))
    );
  });
  
  console.log('[SW Workbox] All routes and strategies configured ✅');
  
} else {
  console.error('[SW Workbox] Workbox failed to load ❌');
}

// Global error handler
self.addEventListener('error', (event) => {
  console.error('[SW Workbox] Service Worker error:', event.error);
});

self.addEventListener('unhandledrejection', (event) => {
  console.error('[SW Workbox] Unhandled promise rejection:', event.reason);
});

console.log('[SW Workbox] Service Worker fully configured and ready! 🚀');
