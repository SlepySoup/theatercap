const CACHE = 'theatercap-v1'

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      const html = await (await fetch('./', { cache: 'no-cache' })).text()
      const files = [...html.matchAll(/(?:src|href)="(\.\/[^"]+)"/g)].map((m) => m[1])
      await cache.addAll([...new Set(['./', ...files])])
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const old = (await caches.keys()).filter((k) => k.startsWith('theatercap-') && k !== CACHE)
      await Promise.all(old.map((k) => caches.delete(k)))
      await self.clients.claim()
    })(),
  )
})

async function fetchAndStore(request) {
  const response = await fetch(request)
  if (response.ok) {
    const copy = response.clone()
    caches.open(CACHE).then((c) => c.put(request, copy)).catch(() => {})
  }
  return response
}

// Versioned files never change, so the cached copy is always right.
async function cacheFirst(request) {
  return (await caches.match(request)) || fetchAndStore(request)
}

// Fresh when the signal is good; the cached copy after 3 s on a weak theater signal.
async function networkFirst(request) {
  const cached = await caches.match(request)
  const network = fetchAndStore(request)
  if (!cached) return network
  const timeout = new Promise((resolve) => setTimeout(resolve, 3000, cached))
  return Promise.race([network.catch(() => cached), timeout])
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  const sameOrigin = url.origin === self.location.origin
  if (sameOrigin && url.pathname.includes('/assets/')) {
    event.respondWith(cacheFirst(request))
  } else if (sameOrigin) {
    event.respondWith(networkFirst(request))
  }
})
