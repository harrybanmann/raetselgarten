// Netz zuerst, damit Updates ankommen; ohne Netz aus dem Zwischenspeicher.
const FILES = ['./', 'index.html', 'words.js', 'gen.js', 'wort.js', 'code.js', 'woerter.txt', 'haeufig.txt', 'manifest.webmanifest', 'icon.png'];
self.addEventListener('install', e => e.waitUntil(caches.open('v1').then(c => c.addAll(FILES))));
self.addEventListener('fetch', e => e.respondWith(
  fetch(e.request).then(r => {
    if (r.ok) { const copy = r.clone(); caches.open('v1').then(c => c.put(e.request, copy)); }
    return r;
  }).catch(() => caches.match(e.request))));
