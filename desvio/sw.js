// La web se ha mudado: borra la copia que guardaba el navegador y se quita
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('caridad-')).map(k => caches.delete(k)))).then(() => self.registration.unregister())));
