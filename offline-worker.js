const { version, assets } = /* OFFLINE_MANIFEST */ null;
const scope = self.registration.scope;
const cachePrefix = `pak-og-afsted-offline-${encodeURIComponent(scope)}-`;
const cacheName = `${cachePrefix}${version}`;
const indexUrl = new URL('index.html', scope).href;
const assetUrls = new Set(assets.map(({ path }) => new URL(path, scope).href));

async function refreshCache() {
  const cache = await caches.open(cacheName);
  await cache.addAll(assets.map(({ path, integrity }) => new Request(
    new URL(path, scope),
    { cache: 'reload', integrity },
  )));
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    try {
      await refreshCache();
    } catch (error) {
      await caches.delete(cacheName);
      throw error;
    }
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const names = await caches.keys();
    await Promise.all(names
      .filter((name) => name.startsWith(cachePrefix) && name !== cacheName)
      .map((name) => caches.delete(name)));
  })());
});

self.addEventListener('message', (event) => {
  if (event.data?.type === 'ACTIVATE_UPDATE') {
    event.waitUntil(self.skipWaiting());
  } else if (event.data?.type === 'REFRESH_OFFLINE_CACHE' && event.ports[0]) {
    event.waitUntil((async () => {
      try {
        await refreshCache();
        event.ports[0].postMessage({ ok: true });
      } catch (error) {
        console.error('Kunne ikke opdatere offline-filer:', error);
        event.ports[0].postMessage({ ok: false });
      }
    })());
  }
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== new URL(scope).origin || !url.href.startsWith(scope)) return;
  if (request.mode !== 'navigate' && !assetUrls.has(url.href)) return;

  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    const cached = await cache.match(request.mode === 'navigate' ? indexUrl : request);
    return cached || fetch(request);
  })());
});
