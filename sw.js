// =====================================================================
// オフライン用(Service Worker)
//   いちど ひらいた ファイルを スマホに ほぞんして、ネットが なくても うごくように する。
//   アプリを なおしたら VERSION を かえる(かえないと 古い ファイルの まま に なる)。
// =====================================================================
const VERSION = 'v16';
const CACHE = 'ninja-sansu-' + VERSION;
const FILES = [
  './', './index.html', './manifest.webmanifest',
  './css/style.css?v=16', './css/sprites.css?v=16',
  './js/util.js?v=16', './js/art-oni.js?v=16', './js/art-yokai.js?v=16', './js/art-more.js?v=16', './js/art-items.js?v=16',
  './js/sprites.js?v=16', './js/art-sprites.js?v=16', './js/units.js?v=16', './js/app.js?v=16',
  './icons/icon-192.png', './icons/icon-512.png',
];
// ドット絵の一覧(js/sprites.js)を読みこんで、絵のファイルも はじめから ほぞんする
try {
  importScripts('./js/sprites.js?v=16');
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
    // cache:'no-cache' = ブラウザの「10分間の使い回し」をせず、毎回サーバーに「変わった?」と確認する
    // (変わっていなければ小さな返事だけなので軽い)。これで更新がすぐ反映される
    fetch(e.request, { cache: 'no-cache' }).then(res => {
      const copy = res.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy));
      return res;
    }).catch(() => caches.match(e.request, { ignoreSearch: false }).then(r => r || caches.match('./index.html')))
  );
});
