// Gjør at appen åpner uten dekning. Øk VERSJON ved hver endring i appen.
const VERSJON = 'jakthund-6';
const FILER = ['./', 'index.html', 'manifest.webmanifest', 'css/app.css', 'js/app.js', 'js/innhold.js', 'js/regler.js', 'js/lager.js', 'js/tips.js', 'ikoner/ikon-180.png', 'ikoner/ikon-192.png', 'ikoner/ikon-512.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(VERSJON).then(c => c.addAll(FILER.map(f => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(n => Promise.all(n.filter(x => x.startsWith('jakthund-') && x !== VERSJON).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSJON).then(c => c.match(e.request, { ignoreSearch: true })).then(r => r || fetch(e.request)));
});
