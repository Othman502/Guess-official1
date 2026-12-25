const CACHE = 'wujuh-aldawla-v3'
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
  '/precache-assets.json',
  '/sounds/correct.wav',
  '/sounds/wrong.wav',
  '/sounds/tick.wav',
  '/sounds/timeout.wav',
  '/sounds/promotion.wav',
  '/sounds/badge.wav',
  '/sounds/tap.wav',
  '/sounds/silent.wav',
]

async function cacheUrls(cache, urls) {
  await Promise.all(
    urls.map(async (url) => {
      try {
        const response = await fetch(url, { cache: 'reload' })
        if (response.ok) await cache.put(url, response)
      } catch {
        // A missing optional asset should not block the rest of the offline cache.
      }
    }),
  )
}

async function precacheApp(cache) {
  await cacheUrls(cache, SHELL)
  try {
    const imagesResponse = await fetch('/precache-images.json', { cache: 'reload' })
    const images = await imagesResponse.json()
    if (Array.isArray(images)) await cacheUrls(cache, images)
  } catch {
    // Portraits can still be cached on the first successful image request.
  }
  try {
    const assetsResponse = await fetch('/precache-assets.json', { cache: 'reload' })
    if (assetsResponse.ok) {
      const assets = await assetsResponse.json()
      if (Array.isArray(assets)) await cacheUrls(cache, assets)
    }
  } catch {
    // Dev builds may not ship a hashed asset list.
  }
  try {
    const page = await fetch('/index.html', { cache: 'reload' })
    const html = await page.clone().text()
    await cache.put('/index.html', page.clone())
    await cache.put('/', page)
    const hashed = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((match) => match[1])
    if (hashed.length) await cacheUrls(cache, hashed)
  } catch {
    // Navigation fallback still uses whatever shell was cached.
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE)
      await precacheApp(cache)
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

function isCacheFirst(url) {
  return (
    url.pathname === '/' ||
    url.pathname === '/index.html' ||
    url.pathname === '/manifest.json' ||
    url.pathname === '/precache-images.json' ||
    url.pathname === '/precache-assets.json' ||
    url.pathname.startsWith('/assets/') ||
    url.pathname.startsWith('/images/') ||
    url.pathname.startsWith('/fonts/') ||
    url.pathname.startsWith('/sounds/') ||
    url.pathname.endsWith('.svg') ||
    url.pathname.endsWith('.png') ||
    url.pathname.endsWith('.jpg') ||
    url.pathname.endsWith('.webp') ||
    url.pathname.endsWith('.woff2') ||
    url.pathname.endsWith('.otf') ||
    url.pathname.endsWith('.ttf') ||
    url.pathname.endsWith('.json')
  )
}

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  if (url.origin !== self.location.origin) return

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE)
      const cached = (await cache.match(event.request)) || (await cache.match(url.pathname))

      if (event.request.mode === 'navigate') {
        if (cached) return cached
        try {
          const fresh = await fetch(event.request)
          if (fresh.ok) {
            cache.put(event.request, fresh.clone())
            cache.put('/index.html', fresh.clone())
          }
          return fresh
        } catch {
          const fallback = (await cache.match('/index.html')) || (await cache.match('/'))
          if (fallback) return fallback
          throw new Error('offline')
        }
      }

      if (cached && isCacheFirst(url)) return cached

      try {
        const fresh = await fetch(event.request)
        if (fresh.ok) cache.put(event.request, fresh.clone())
        return fresh
      } catch {
        if (cached) return cached
        throw new Error('offline')
      }
    })(),
  )
})
