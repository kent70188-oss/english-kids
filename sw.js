// 英文小學堂手機版：離線快取
const CACHE = 'kids-3be318dc93';
const FILES = ["./", "align.js", "app.js", "bridge.js", "data.js", "ex_zh.js", "icon-192.png", "icon-512.png", "icons.js", "index.html", "manifest.json", "mouth.js", "pics.js", "sounds/aa.wav", "sounds/ae.wav", "sounds/ar.wav", "sounds/aw.wav", "sounds/ay.wav", "sounds/ch.wav", "sounds/ee.wav", "sounds/eh.wav", "sounds/er.wav", "sounds/eye.wav", "sounds/f.wav", "sounds/ih.wav", "sounds/ipa/aa.mp3", "sounds/ipa/ae.mp3", "sounds/ipa/aw.mp3", "sounds/ipa/ch.mp3", "sounds/ipa/ee.mp3", "sounds/ipa/eh.mp3", "sounds/ipa/f.mp3", "sounds/ipa/ih.mp3", "sounds/ipa/j.mp3", "sounds/ipa/k.mp3", "sounds/ipa/l.mp3", "sounds/ipa/n.mp3", "sounds/ipa/ng.mp3", "sounds/ipa/oo.mp3", "sounds/ipa/r.mp3", "sounds/ipa/s.mp3", "sounds/ipa/schwa.mp3", "sounds/ipa/sh.mp3", "sounds/ipa/th.mp3", "sounds/ipa/uu.mp3", "sounds/ipa/w.mp3", "sounds/j.wav", "sounds/k.wav", "sounds/n.wav", "sounds/ng.wav", "sounds/oh.wav", "sounds/oo.wav", "sounds/or.wav", "sounds/ow.wav", "sounds/r.wav", "sounds/s.wav", "sounds/sh.wav", "sounds/shun.wav", "sounds/th.wav", "sounds/uh.wav", "sounds/ul.wav", "sounds/uu.wav", "sounds/w.wav", "sounds/you.wav", "speech.js", "styles.css"];
self.addEventListener('install', (e) => e.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES)).then(() => self.skipWaiting())));
self.addEventListener('activate', (e) => e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  // 聲音檔交給瀏覽器自己處理（iPhone 播聲音要分段讀取，經過離線快取會播不出來）
  if (e.request.headers.get('range') || /\.(mp3|wav)(\?|$)/.test(e.request.url)) return;
  e.respondWith(fetch(e.request).then((r) => { const c = r.clone(); caches.open(CACHE).then((x) => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request, { ignoreSearch: true })));
});
