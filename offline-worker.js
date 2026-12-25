const { version, assets } = /* OFFLINE_MANIFEST */ null;
const scope = self.registration.scope;
const cachePrefix = `pak-og-afsted-offline-${encodeURIComponent(scope)}-`;
const cacheName = `${cachePrefix}${version}`;
const indexUrl = new URL('index.html', scope).href;
const assetUrls = new Set(assets.map(({ path }) => new URL(path, scope).href));

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(cacheName);
    try {
      await cache.addAll(assets.map(({ path, integrity }) => new Request(
        new URL(path, scope),
        { cache: 'reload', integrity },
      )));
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
