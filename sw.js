// 薬チェックの入口ページを、スマホの中に覚えておく(2026-12-24〜。開くたびにネットから取らないので速い)。
// 入口ページ・図柄だけ。Google とのやり取り(記録)はここを通さない。
// 覚えたものをすぐ出して、裏で新しい版を取っておく(直した版は次に開いたときから)。
const CACHE = 'mc-shell-1';
const FILES = ['./', './icon-180.png', './icon-512.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== self.location.origin) return;   // Google などはそのまま
  const key = req.mode === 'navigate' || url.pathname.endsWith('/index.html') ? './' : req;
  e.respondWith(caches.open(CACHE).then(async (c) => {
    const hit = await c.match(key, { ignoreSearch: true });
    const net = fetch(req.mode === 'navigate' ? url.origin + url.pathname : req, { cache: 'no-cache' })
      .then((r) => { if (r.ok && r.type === 'basic') c.put(key, r.clone()); return r; })
      .catch(() => hit);
    if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
    return net;
  }));
});
