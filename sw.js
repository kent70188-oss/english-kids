// 英文小學堂手機版：離線快取
const CACHE = 'kids-14ffbab823';
const FILES = ["./", "align.js", "app.js", "bridge.js", "data.js", "ex_zh.js", "icon-192.png", "icon-512.png", "icons.js", "index.html", "manifest.json", "mouth.js", "pics.js", "sounds/aa.wav", "sounds/ae.wav", "sounds/ar.wav", "sounds/aw.wav", "sounds/ay.wav", "sounds/ch.wav", "sounds/ee.wav", "sounds/eh.wav", "sounds/er.wav", "sounds/eye.wav", "sounds/f.wav", "sounds/ih.wav", "sounds/j.wav", "sounds/k.wav", "sounds/n.wav", "sounds/ng.wav", "sounds/oh.wav", "sounds/oo.wav", "sounds/or.wav", "sounds/ow.wav", "sounds/r.wav", "sounds/s.wav", "sounds/sh.wav", "sounds/shun.wav", "sounds/th.wav", "sounds/uh.wav", "sounds/ul.wav", "sounds/uu.wav", "sounds/w.wav", "sounds/you.wav", "speech.js", "styles.css"];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(fetch(e.request).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
