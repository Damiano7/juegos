// =====================================================================
// SERVICE WORKER: guarda una copia del juego en el celular para que
// ande sin internet. CADA VEZ QUE SE SUBAN CAMBIOS, subir VERSION en 1
// (así el celular baja la versión nueva).
// =====================================================================
const VERSION = 1;
const CACHE = 'roma-squishies-v' + VERSION;
const ARCHIVOS = [
  './', 'index.html', 'manifest.webmanifest',
  'lib/phaser.min.js', 'lib/fuentes/fredoka-latin-600-normal.woff2', 'lib/fuentes/fredoka-latin-700-normal.woff2',
  'js/sonido.js', 'js/guardado.js', 'js/ui.js', 'js/squishy.js', 'js/roma.js',
  'js/escenas/inicio.js', 'js/escenas/prueba.js', 'js/main.js',
  'iconos/icono-192.png', 'iconos/icono-512.png', 'iconos/icono-maskable-512.png',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((claves) => Promise.all(claves.filter((k) => k.startsWith('roma-squishies-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Primero la copia guardada (rápido y sin internet); si no está, la red.
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then((guardado) => guardado || fetch(e.request))
  );
});
