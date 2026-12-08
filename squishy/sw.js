// =====================================================================
// SERVICE WORKER: permite jugar sin internet.
// Con internet: SIEMPRE trae la versión más nueva del servidor (y la guarda).
// Sin internet: usa la última copia guardada en el celular.
// Al subir cambios, subir VERSION (y VERSION_JUEGO en js/main.js, que se ve
// en la pantalla de título para saber qué versión está corriendo).
// =====================================================================
const VERSION = 18;
const CACHE = 'roma-squishies-v' + VERSION;
const ARCHIVOS = [
  './', 'index.html', 'manifest.webmanifest',
  'lib/phaser.min.js', 'lib/fuentes/fredoka-latin-600-normal.woff2', 'lib/fuentes/fredoka-latin-700-normal.woff2',
  'js/sonido.js', 'js/guardado.js', 'js/ui.js', 'js/squishy.js', 'js/gomera.js', 'js/roma.js',
  'js/niveles.js', 'js/escenas/inicio.js', 'js/escenas/base.js', 'js/escenas/historia.js', 'js/escenas/opciones.js', 'js/escenas/mapa.js', 'js/escenas/busqueda.js',
  'js/escenas/estante.js', 'js/escenas/bao.js', 'js/escenas/dumpling.js', 'js/escenas/manteca.js',
  'js/escenas/gatito.js', 'js/escenas/murcielago.js', 'js/escenas/gelatina.js', 'js/escenas/arana.js',
  'js/escenas/caramelo.js', 'js/escenas/jefe.js',
  'js/escenas/dona.js', 'js/escenas/cupcake.js', 'js/escenas/malvavisco.js', 'js/escenas/osito.js', 'js/escenas/galletita.js',
  'js/escenas/pinguino.js', 'js/escenas/helado.js', 'js/escenas/foca.js', 'js/escenas/nieve.js', 'js/escenas/oso.js',
  'js/escenas/pulpo.js', 'js/escenas/ballena.js', 'js/escenas/estrellamar.js', 'js/escenas/ajolote.js', 'js/escenas/medusa.js',
  'js/escenas/nube.js', 'js/escenas/unicornio.js', 'js/escenas/estrellita.js', 'js/escenas/arcoiris.js', 'js/escenas/reina.js', 'js/escenas/final2.js', 'js/escenas/final.js', 'js/main.js',
  'iconos/icono-192.png', 'iconos/icono-512.png', 'iconos/icono-maskable-512.png',
];

// Instalar: baja todo de nuevo (sin usar copias viejas del navegador)
self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE)
    .then((c) => c.addAll(ARCHIVOS.map((u) => new Request(u, { cache: 'reload' }))))
    .then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys()
    .then((claves) => Promise.all(claves.filter((k) => k.startsWith('roma-squishies-') && k !== CACHE).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// Sin el "?v=..." para que cada archivo tenga una sola copia guardada
function sinVersion(url) { const u = new URL(url); u.search = ''; return u.href; }

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || !e.request.url.startsWith(self.location.origin)) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    try {
      // Primero el servidor (máximo 4 segundos), preguntando siempre si hay algo nuevo
      const ctrl = new AbortController();
      const corte = setTimeout(() => ctrl.abort(), 4000);
      const resp = await fetch(e.request.url, { cache: 'no-cache', signal: ctrl.signal });
      clearTimeout(corte);
      if (resp.ok) cache.put(sinVersion(e.request.url), resp.clone());
      return resp;
    } catch (err) {
      // Sin internet: la copia guardada
      const guardado = await cache.match(sinVersion(e.request.url)) || await caches.match(e.request, { ignoreSearch: true });
      return guardado || Response.error();
    }
  })());
});
