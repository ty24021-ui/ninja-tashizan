// =====================================================================
// オフライン用(Service Worker)
//   いちど ひらいた ファイルを スマホに ほぞんして、ネットが なくても うごくように する。
//   アプリを なおしたら VERSION を かえる(かえないと 古い ファイルの まま に なる)。
// =====================================================================
const VERSION = 'v10';
const CACHE = 'ninja-sansu-' + VERSION;
const FILES = [
  './', './index.html', './manifest.webmanifest',
  './css/style.css?v=10',
  './js/util.js?v=10', './js/art-oni.js?v=10', './js/art-yokai.js?v=10', './js/art-items.js?v=10', './js/units.js?v=10', './js/app.js?v=10',
  './icons/icon-192.png', './icons/icon-512.png',
];
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
// ネットが あれば あたらしい ファイルを つかい、なければ ほぞんした ファイルを つかう
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith(
    fetch(e.request).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: false }).then(r => r || caches.match('./index.html')))
  );
});
