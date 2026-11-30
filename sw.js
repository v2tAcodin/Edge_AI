// Version: 7.1.0 // Project Thai // Calm Minimal Screens Rebuild
// ==========================================

const CACHE_NAME = 'project-thai-showcase-v7.1.0';

const PRECACHE_ASSETS = [
    './',
    './index.html',
    './notes.html',
    './manifest.json',
    './assets/icons/icon.svg',
    './assets/icons/icon-192.png',
    './assets/icons/icon-512.png',
    // Self-Hosted Offline Fonts (Inter + JetBrains Mono)
    './assets/fonts/inter-latin.woff2',
    './assets/fonts/inter-vietnamese.woff2',
    './assets/fonts/jetbrains-mono-latin.woff2',
    './assets/fonts/jetbrains-mono-vietnamese.woff2',
    // Calm Minimal Design System
    './css/ds/tokens.css',
    './css/ds/base.css',
    './css/ds/components.css',
    './css/ds/screens.css',
    // CSS Base (legacy until Phase D/E cleanup)
    './css/base/tokens.css',
    './css/base/reset.css',
    './css/base/layout.css',
    // CSS Components
    './css/components/buttons.css',
    './css/components/cards.css',
    './css/components/nav.css',
    './css/components/modal-toast.css',
    './css/components/forms.css',
    './css/components/search.css',
    './css/components/audio.css',
    './css/components/quick-notes.css',
    // CSS Pages
    './css/pages/skill-tree.css',
    './css/pages/projects-grid.css',
    './css/pages/deep-dive-hud.css',
    './css/pages/profile.css',
    './css/pages/admin.css',
    './css/pages/notes-page.css',
    // JS Core & Data
    './js/core/utils.js',
    './js/core/icons.js',
    './js/core/theme.js',
    './js/core/pwa.js',
    './js/core/portfolio-controller.js',
    './js/data/portfolio-data.js',
    // JS Features
    './js/features/cyber-tree3d.js',
    './js/features/portfolio-grid.js',
    './js/features/portfolio-hud.js',
    './js/features/portfolio-admin.js',
    './js/features/profile.js',
    './js/features/quick-notes.js',
    './js/features/audio.js',
    './js/features/search.js',
    // JS Page Entries
    './js/pages/main.js',
    './js/pages/notes.js'
];

// External CDN assets cached best-effort so offline/blocked CDNs never abort local precache
const CDN_ASSETS = [
    'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js',
    'https://cdn.jsdelivr.net/npm/three@0.128.0/examples/js/controls/OrbitControls.js'
];

// --- Install Event: Pre-cache Local Assets + Best-Effort CDN ---
self.addEventListener('install', (event) => {
    event.waitUntil(
        caches.open(CACHE_NAME).then(async (cache) => {
            await cache.addAll(PRECACHE_ASSETS);
            await Promise.allSettled(
                CDN_ASSETS.map((url) =>
                    cache.add(url).catch((err) => {
                        console.warn('[SW] Optional CDN precache skipped:', url, err);
                    })
                )
            );
        }).then(() => self.skipWaiting())
    );
});

// --- Activate Event: Cleanup Old Caches ---
self.addEventListener('activate', (event) => {
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((name) => {
                    if (name !== CACHE_NAME) {
                        return caches.delete(name);
                    }
                })
            );
        }).then(() => self.clients.claim())
    );
});

// --- Fetch Event: Smart Cache Strategy ---
self.addEventListener('fetch', (event) => {
    const request = event.request;

    // Only cache GET requests
    if (request.method !== 'GET') return;

    const url = new URL(request.url);

    // 1. Navigation requests (HTML pages): Network first, fallback to Cache
    if (request.mode === 'navigate') {
        event.respondWith(
            fetch(request)
                .then((networkResponse) => {
                    if (networkResponse && networkResponse.status === 200) {
                        const responseClone = networkResponse.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
                    }
                    return networkResponse;
                })
                .catch(async () => {
                    const cachedResponse = await caches.match(request, { ignoreSearch: true });
                    if (cachedResponse) return cachedResponse;
                    return caches.match('./index.html');
                })
        );
        return;
    }

    // 2. Code Assets (JS, CSS): Network first, fallback to Cache
    const isCodeAsset = url.pathname.endsWith('.js') || url.pathname.endsWith('.css');
    if (isCodeAsset) {
        event.respondWith(
            fetch(request)
                .then((networkResponse) => {
                    if (networkResponse && networkResponse.status === 200) {
                        const responseClone = networkResponse.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
                    }
                    return networkResponse;
                })
                .catch(() => caches.match(request, { ignoreSearch: true }))
        );
        return;
    }

    // 3. Media & Static Assets (Fonts, Images, Audio, Icons): Stale-While-Revalidate
    event.respondWith(
        caches.match(request, { ignoreSearch: true }).then((cachedResponse) => {
            const fetchPromise = fetch(request)
                .then((networkResponse) => {
                    if (networkResponse && networkResponse.status === 200) {
                        const responseClone = networkResponse.clone();
                        caches.open(CACHE_NAME).then((cache) => cache.put(request, responseClone));
                    }
                    return networkResponse;
                })
                .catch(() => cachedResponse);

            return cachedResponse || fetchPromise;
        })
    );
});
