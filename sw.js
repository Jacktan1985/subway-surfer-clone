// Offline support. The page is network-first, so a new deploy shows up on the next online visit.
// Everything else is cache-first: bump VERSION when an icon or library file changes.
const VERSION = 'sunline-v1';
const THREE_URL = 'https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';
const FONT_CSS = 'https://fonts.googleapis.com/css2?family=Racing+Sans+One&family=Rubik:wght@500;700&display=swap';
const LOCAL = ['/', '/manifest.webmanifest', '/icons/icon-192.png', '/icons/icon-512.png', '/icons/apple-touch-icon.png', '/icons/favicon-48.png'];
const CDN = ['cdnjs.cloudflare.com', 'fonts.googleapis.com', 'fonts.gstatic.com'];

async function cacheFonts(cache) {
  const res = await fetch(FONT_CSS, { mode: 'cors' });
  if (!res.ok) return;
  await cache.put(FONT_CSS, res.clone());
  // Only the basic Latin files are needed.
  const files = [...(await res.text()).matchAll(/\/\* latin \*\/[^}]*?url\(([^)]+)\)/g)].map(m => m[1]);
  await Promise.all([...new Set(files)].map(u => cache.add(new Request(u, { mode: 'cors' }))));
}

self.addEventListener('install', event => {
  event.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll([...LOCAL.map(u => new Request(u, { cache: 'reload' })), new Request(THREE_URL, { mode: 'cors' })]);
    await cacheFonts(cache).catch(() => {}); // the game still works with fallback fonts
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) if (key.startsWith('sunline-') && key !== VERSION) await caches.delete(key);
    await self.clients.claim();
  })());
});

async function page(event) {
  const cache = await caches.open(VERSION), saved = await cache.match('/', { ignoreVary: true });
  const online = fetch(event.request).then(res => {
    if (res.ok && !res.redirected && new URL(event.request.url).pathname === '/') event.waitUntil(cache.put('/', res.clone()));
    return res;
  });
  if (!saved) return online;
  // Offline, or no answer within 4 seconds: open the saved copy.
  return Promise.race([online, new Promise(done => setTimeout(done, 4000, saved))]).catch(() => saved);
}

async function asset(request) {
  const cache = await caches.open(VERSION);
  const hit = await cache.match(request.url, { ignoreVary: true });
  if (hit) return hit;
  const res = await fetch(request);
  if (res.ok) await cache.put(request.url, res.clone());
  return res;
}

self.addEventListener('fetch', event => {
  const { request } = event, url = new URL(request.url);
  if (request.method !== 'GET') return;
  if (request.mode === 'navigate') event.respondWith(page(event));
  else if (CDN.includes(url.hostname) || (url.origin === location.origin && LOCAL.includes(url.pathname))) event.respondWith(asset(request));
});
