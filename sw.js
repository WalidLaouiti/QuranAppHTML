/* Service worker : rend l'application utilisable sans reseau.
 *
 * Tout le contenu (texte du Coran, CSS, JS, polices) est statique et deja local,
 * il suffit donc de le mettre en cache une fois pour que l'app fonctionne
 * entierement hors-ligne.
 *
 * Deux strategies :
 *  - le document HTML : reseau d'abord (pour recuperer la derniere version publiee
 *    sur GitHub Pages), cache en secours si hors-ligne ;
 *  - les autres fichiers (libs, polices, icones) : cache d'abord, ils ne changent
 *    qu'avec une nouvelle version de CACHE_NAME.
 *
 * Les chemins sont relatifs au sw.js, donc valables aussi sous /QuranAppHTML/.
 */
var CACHE_NAME = 'quran-app-v4';

var ASSETS = [
  './',
  'index.html',
  'manifest.webmanifest',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'lib/jquery-mobile-1.4.5/jquery-1.11.1.min.js',
  'lib/jquery-mobile-1.4.5/jquery.mobile-1.4.5.min.js',
  'lib/jquery-mobile-1.4.5/jquery.mobile-1.4.5.min.css',
  'lib/fonts/fonts.css',
  'lib/fonts/amiri-arabic-400.woff2',
  'lib/fonts/amiri-arabic-700.woff2',
  'lib/fonts/amiri-latin-400.woff2',
  'lib/fonts/amiri-latin-700.woff2',
  'lib/fonts/amiri-latin-ext-400.woff2',
  'lib/fonts/amiri-latin-ext-700.woff2',
  'lib/fonts/noto-kufi-arabic.woff2',
  'lib/fonts/noto-kufi-latin.woff2',
  'lib/fonts/noto-kufi-latin-ext.woff2',
  'lib/fonts/noto-kufi-math.woff2',
  'lib/fonts/noto-kufi-symbols.woff2'
];

self.addEventListener('install', function(event) {
  event.waitUntil(
    caches.open(CACHE_NAME).then(function(cache) {
      return cache.addAll(ASSETS);
    }).then(function() {
      return self.skipWaiting();
    })
  );
});

self.addEventListener('activate', function(event) {
  event.waitUntil(
    caches.keys().then(function(names) {
      return Promise.all(names.map(function(name) {
        return name === CACHE_NAME ? null : caches.delete(name);
      }));
    }).then(function() {
      return self.clients.claim();
    })
  );
});

// Reseau d'abord, avec rafraichissement du cache : utilise pour le HTML.
function networkFirst(request) {
  return fetch(request).then(function(response) {
    if (response && response.ok) {
      var copy = response.clone();
      caches.open(CACHE_NAME).then(function(cache) { cache.put(request, copy); });
    }
    return response;
  }).catch(function() {
    return caches.match(request).then(function(cached) {
      // Hors-ligne sur une URL non mise en cache telle quelle (ancre, parametres) :
      // on retombe sur la page d'accueil, seule page de l'application.
      return cached || caches.match('./') || caches.match('index.html');
    });
  });
}

// Cache d'abord : utilise pour les libs, polices et icones.
function cacheFirst(request) {
  return caches.match(request).then(function(cached) {
    if (cached) return cached;
    return fetch(request).then(function(response) {
      if (response && response.ok && request.method === 'GET') {
        var copy = response.clone();
        caches.open(CACHE_NAME).then(function(cache) { cache.put(request, copy); });
      }
      return response;
    });
  });
}

self.addEventListener('fetch', function(event) {
  var request = event.request;
  if (request.method !== 'GET') return;
  // On ne s'occupe que de nos propres fichiers
  if (new URL(request.url).origin !== self.location.origin) return;

  var isDocument = request.mode === 'navigate' ||
                   (request.headers.get('accept') || '').indexOf('text/html') !== -1;
  event.respondWith(isDocument ? networkFirst(request) : cacheFirst(request));
});
