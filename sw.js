// sw.js — GlobalG.A.P. Audit App
// ⚠️ BELANGRIJK: verhoog CACHE_VERSION bij ELKE update van de app-bestanden

const CACHE_VERSION = 'v2'; // ← verhoog dit nummer (v3, v4, ...) bij elke wijziging
const CACHE_NAME = `globalgap-audit-cache-${CACHE_VERSION}`;

const BESTANDEN_OM_TE_CACHEN = [
  './',
  './index.html',
  './GlobalGAP_MultiLocatie_Dashboard.html',
  './manifest.json',
  './icon.svg'
];

// --- INSTALL: nieuwe cache vullen, direct activeren ---
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return cache.addAll(BESTANDEN_OM_TE_CACHEN);
    })
  );
  self.skipWaiting(); // ← nieuwe SW wacht niet, activeert meteen
});

// --- ACTIVATE: oude caches opruimen, direct controle overnemen ---
self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNamen) => {
      return Promise.all(
        cacheNamen
          .filter((naam) => naam !== CACHE_NAME) // alles behalve de huidige
          .map((naam) => caches.delete(naam))
      );
    })
  );
  self.clients.claim(); // ← neemt direct controle over open tabbladen
});

// --- FETCH: netwerk eerst proberen, anders cache (zo krijg je altijd het nieuwste als je online bent) ---
self.addEventListener('fetch', (event) => {
  event.respondWith(
    fetch(event.request)
      .then((netwerkResponse) => {
        // Nieuwste versie ophalen én meteen in cache bijwerken
        const kopie = netwerkResponse.clone();
        caches.open(CACHE_NAME).then((cache) => {
          cache.put(event.request, kopie);
        });
        return netwerkResponse;
      })
      .catch(() => {
        // Geen internet? Dan uit cache serveren (offline-functionaliteit)
        return caches.match(event.request);
      })
  );
});
