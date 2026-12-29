const CACHE='daybloom-15ff1bd5f6c4fcc';
const files = ['./', './manifest.webmanifest', './bloom-180.png', './bloom-192.png', './bloom-512.png']
self.addEventListener('install', (e) =>
  e.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      const responses = await Promise.all(
        files.map(async (f) => {
          const r = await fetch(f, { cache: 'reload', redirect: 'error' })
          if (
            !r.ok ||
            (f === './' && !(await r.clone().text()).includes('Daybloom · ADHD Life Planner'))
          )
            throw Error('Incomplete Daybloom release')
          return r
        }),
      )
      await Promise.all(files.map((f, i) => cache.put(f, responses[i])))
      await self.skipWaiting()
    })(),
  ),
)
self.addEventListener('activate', (e) =>
  e.waitUntil(
    (async () => {
      await self.clients.claim()
      await Promise.all(
        (await caches.keys())
          .filter((k) => k.startsWith('daybloom-') && k !== CACHE)
          .map((k) => caches.delete(k)),
      )
    })(),
  ),
)
self.addEventListener('fetch', (e) => {
  if (
    e.request.mode === 'navigate' &&
    new URL(e.request.url).pathname === new URL('install/', self.registration.scope).pathname
  ) {
    e.respondWith(Response.redirect(new URL('?install=1', self.registration.scope).href, 302))
    return
  }
  const url = new URL(e.request.url)
  if (url.origin !== self.location.origin || e.request.method !== 'GET') return
  const path =
    url.pathname === new URL('index.html', self.registration.scope).pathname ? './' : e.request
  e.respondWith(
    caches
      .open(CACHE)
      .then(async (c) => (await c.match(path, { ignoreSearch: true })) || fetch(e.request)),
  )
})
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  e.waitUntil(
    self.clients
      .matchAll({ type: 'window' })
      .then((list) => list[0]?.focus() || self.clients.openWindow('./')),
  )
})
