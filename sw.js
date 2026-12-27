const CACHE_NAME = 'nl-wordle-v4'

self.addEventListener('install', () => {
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))
        )
      )
      .then(() => self.clients.claim())
  )
})

// Network-first (bypassing HTTP disk cache on navigations / pull-to-refresh)
// so deployments take effect immediately, with offline cache fallback
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  const fetchOptions =
    event.request.mode === 'navigate' ? { cache: 'no-cache' } : undefined
  event.respondWith(
    fetch(event.request, fetchOptions)
      .then((response) => {
        if (
          response &&
          response.status === 200 &&
          response.type === 'basic'
        ) {
          const clone = response.clone()
          caches
            .open(CACHE_NAME)
            .then((cache) => cache.put(event.request, clone))
        }
        return response
      })
      .catch(() => caches.match(event.request))
  )
})
