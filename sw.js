// =====================================================================
// オフライン用(Service Worker)
//   いちど ひらいた ファイルを スマホに ほぞんして、ネットが なくても うごくように する。
//   アプリを なおしたら VERSION を かえる(かえないと 古い ファイルの まま に なる)。
// =====================================================================
const VERSION = 'v14';
const CACHE = 'ninja-sansu-' + VERSION;
const FILES = [
  './', './index.html', './manifest.webmanifest',
  './css/style.css?v=14', './css/sprites.css?v=14',
  './js/util.js?v=14', './js/art-oni.js?v=14', './js/art-yokai.js?v=14', './js/art-more.js?v=14', './js/art-items.js?v=14',
  './js/sprites.js?v=14', './js/art-sprites.js?v=14', './js/units.js?v=14', './js/app.js?v=14',
  './icons/icon-192.png', './icons/icon-512.png',
];
// ドット絵の一覧(js/sprites.js)を読みこんで、絵のファイルも はじめから ほぞんする
try {
  importScripts('./js/sprites.js?v=14');
  const S = self.SPRITES || { e: {}, n: [], bg: [] };
  for (const id in S.e) for (const f of S.e[id]) FILES.push(`./assets/sprites/${id}-${f}.png`);
  for (const f of S.n) FILES.push(`./assets/sprites/ninja-${f}.png`);
  for (const b of S.bg) FILES.push(`./assets/bg/bg${b}.png`);
} catch (err) { /* 一覧がなくても アプリは うごく */ }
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
