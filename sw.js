// HEX 333 — service worker. All paths below are relative to this file's own
// location, so this works correctly whether the app is served from a domain
// root or a GitHub Pages subpath like /333hex/Gym/.

const CACHE_NAME = "hex333-v5-reference";
const PRECACHE_URLS = [
  './',
  'index.html',
  'manifest.json',
  'assets/images/obsidian-texture.jpg',
  'css/reset.css',
  'css/variables.css',
  'css/components.css',
  'css/pages.css',
  'css/responsive.css',
  'css/reference.css',
  'js/icons.js',
  'js/storage.js',
  'js/exercises.js',
  'js/workouts.js',
  'js/programs.js',
  'js/gym-assist.js',
  'js/timer.js',
  'js/achievements.js',
  'js/progress.js',
  'js/router.js',
  'js/workout-player.js',
  'js/settings.js',
  'js/app.js',
  'assets/icons/icon-192.png',
  'assets/icons/icon-512.png',
  'assets/icons/icon-maskable-512.png',
];

self.addEventListener('install', (event)=>{
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE_URLS))
      .catch(err => console.warn('HEX333 SW precache issue', err))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event)=>{
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event)=>{
  const req = event.request;
  if (req.method !== 'GET') return;

  // Never intercept cross-origin requests (Google Search, font CDN, etc.) —
  // let those go straight to the network / fail naturally offline.
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    caches.match(req).then(cached=>{
      const networkFetch = fetch(req).then(res=>{
        if (res && res.status===200){
          const copy = res.clone();
          caches.open(CACHE_NAME).then(cache=> cache.put(req, copy));
        }
        return res;
      }).catch(()=> cached || caches.match('index.html'));
      return cached || networkFetch;
    })
  );
});
// Reference UI cache bump
