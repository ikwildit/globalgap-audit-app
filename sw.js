const CACHE_NAME = 'gap-audit-cache-v3';
const CORE_FILES = [
  './GlobalGAP_MultiLocatie_Dashboard.html',
  './manifest.json',
  './icon.svg'
];

self.addEventListener('install', e=>{
  e.waitUntil(caches.open(CACHE_NAME).then(cache=>cache.addAll(CORE_FILES)));
});

self.addEventListener('activate', e=>{
  e.waitUntil(
    caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k))))
  );
});

self.addEventListener('fetch', e=>{
  e.respondWith(
    caches.match(e.request).then(cached=>{
      if(cached) return cached;
      return fetch(e.request).then(response=>{
        if(response.status===200){
          const clone = response.clone();
          caches.open(CACHE_NAME).then(cache=>cache.put(e.request, clone));
        }
        return response;
      }).catch(()=> caches.match('./GlobalGAP_MultiLocatie_Dashboard.html'));
    })
  );
});