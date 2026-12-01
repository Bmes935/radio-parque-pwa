/* Service Worker: hace que la página se pueda instalar y abra rápido.
 * - Archivos de la app: se sirven del caché y se actualizan en segundo plano.
 * - Planilla de Google Sheets: siempre de la red (con respaldo al caché).
 * - Stream de audio: NUNCA se cachea.
 * Al cambiar archivos, subir el número de VERSION para forzar la actualización. */
var VERSION = "radio-v2";
var ARCHIVOS = [
  "./",
  "index.html",
  "styles.css?v=2",
  "app.js?v=2",
  "config.js?v=2",
  "manifest.webmanifest",
  "data/novedades.csv",
  "icons/logo.svg",
  "icons/icon-192.png",
  "icons/icon-512.png",
  "icons/icon-maskable-512.png"
];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(VERSION).then(function (c) { return c.addAll(ARCHIVOS); }));
  self.skipWaiting();
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (claves) {
      return Promise.all(claves.filter(function (k) { return k !== VERSION; })
        .map(function (k) { return caches.delete(k); }));
    })
  );
  self.clients.claim();
});

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);

  // Audio en vivo y otros orígenes (excepto la planilla): dejar pasar sin tocar
  var esPlanilla = url.hostname.indexOf("docs.google.com") > -1 || url.hostname.indexOf("googleusercontent.com") > -1;
  if (url.origin !== location.origin && !esPlanilla) return;
  if (req.destination === "audio" || req.headers.get("range")) return;

  if (esPlanilla || url.pathname.endsWith(".csv")) {
    // Red primero: los datos tienen que estar frescos
    e.respondWith(
      fetch(req).then(function (res) {
        var copia = res.clone();
        caches.open(VERSION).then(function (c) { c.put(req, copia); });
        return res;
      }).catch(function () { return caches.match(req); })
    );
    return;
  }

  // Caché primero, actualizando en segundo plano
  e.respondWith(
    caches.match(req).then(function (enCache) {
      var red = fetch(req).then(function (res) {
        if (res.ok) {
          var copia = res.clone();
          caches.open(VERSION).then(function (c) { c.put(req, copia); });
        }
        return res;
      }).catch(function () { return enCache; });
      return enCache || red;
    })
  );
});
