// Written by npm run build. Don't edit by hand.
const CACHE = 'hockey-math-73081d4c3d';
const FILES = [
  "./",
  "index.html",
  "manifest.webmanifest",
  "themes/active.js",
  "css/app.css",
  "js/dom.js",
  "js/games/cages.js",
  "js/games/codes.js",
  "js/games/drill.js",
  "js/games/kakuro.js",
  "js/games/machine.js",
  "js/games/pattern.js",
  "js/games/pyramid.js",
  "js/games/stats.js",
  "js/games/sudoku.js",
  "js/games/target.js",
  "js/logic/cages.js",
  "js/logic/codes.js",
  "js/logic/drill.js",
  "js/logic/kakuro.js",
  "js/logic/machine.js",
  "js/logic/num.js",
  "js/logic/pattern.js",
  "js/logic/pyramid.js",
  "js/logic/rng.js",
  "js/logic/stats.js",
  "js/logic/sudoku.js",
  "js/logic/target.js",
  "js/main.js",
  "js/registry.js",
  "js/sound.js",
  "js/store.js",
  "fonts/barlow-condensed-latin-600-normal.woff2",
  "fonts/barlow-condensed-latin-700-normal.woff2",
  "fonts/barlow-condensed-latin-800-italic.woff2",
  "fonts/lexend-latin-400-normal.woff2",
  "fonts/lexend-latin-700-normal.woff2",
  "themes/hockey/icon-180.png",
  "themes/hockey/icon-512.png",
  "themes/hockey/theme.js"
];

self.addEventListener('install', (e) => {
  // 'reload' skips the browser cache, so a new version never mixes with old files.
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k.startsWith('hockey-math-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.registration.scope)) return;
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then((hit) => hit || fetch(e.request)));
});
