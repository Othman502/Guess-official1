const CACHE = 'wujuh-aldawla-v2'
const SHELL = [
  '/',
  '/index.html',
  '/manifest.json',
  '/favicon.svg',
  '/og.jpg',
  '/apple-touch-icon.png',
  '/icon-192.png',
  '/icon-512.png',
  '/syrian-gov-bg-tile.png',
  '/syrian-golden-eagle.svg',
  '/Syrian_logo_icon_gold.svg',
  '/fonts/Najwa_Arabic_Regular.woff2',
  '/fonts/Najwa_Arabic_Regular.otf',
  '/fonts/Najwa_Arabic_Regular.ttf',
  '/precache-images.json',
]

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      await cache.addAll(SHELL)
      try {
        const response = await fetch('/precache-images.json')
        const images = await response.json()
        if (Array.isArray(images)) await cache.addAll(images)
      } catch {
        // Images can still be cached on first successful fetch.
      }
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys()
      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
      await self.clients.claim()
    })(),
  )
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  if (url.origin !== self.location.origin) return

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE)
      const cached = await cache.match(event.request)
      if (cached && (url.pathname.startsWith('/images/') || url.pathname.startsWith('/fonts/'))) {
        return cached
      }
      try {
        const fresh = await fetch(event.request)
        if (fresh.ok) cache.put(event.request, fresh.clone())
        return fresh
      } catch {
        if (cached) return cached
        if (event.request.mode === 'navigate') {
          const fallback = await cache.match('/index.html')
          if (fallback) return fallback
        }
        throw new Error('offline')
      }
    })(),
  )
})
