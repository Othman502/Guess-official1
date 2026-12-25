const CACHE = 'wujuh-aldawla-v6'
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

let precacheStopped = false

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

function isRateLimited(response) {
  return response.status === 429 || response.status >= 500
}

async function oldCacheNames() {
  const keys = await caches.keys()
  return keys.filter((key) => key.startsWith('wujuh-aldawla-') && key !== CACHE)
}

async function copyFromOldCaches(cache, urls) {
  const oldNames = await oldCacheNames()
  for (const url of urls) {
    if (await cache.match(url)) continue
    for (const name of oldNames) {
      const previous = await caches.open(name)
      const hit = (await previous.match(url)) || (await previous.match(new URL(url, self.location.origin).pathname))
      if (hit) {
        await cache.put(url, hit.clone())
        break
      }
    }
  }
}

async function fetchMissing(cache, urls) {
  const missing = []
  for (const url of urls) {
    if (!(await cache.match(url))) missing.push(url)
  }
  for (let index = 0; index < missing.length; index += 3) {
    if (precacheStopped) return
    const batch = missing.slice(index, index + 3)
    await Promise.all(
      batch.map(async (url) => {
        if (precacheStopped) return
        try {
          const response = await fetch(url)
          if (isRateLimited(response)) {
            precacheStopped = true
            return
          }
          if (response.ok) await cache.put(url, response.clone())
        } catch {
          // Runtime cache-first can fill this later.
        }
      }),
    )
    if (index + 3 < missing.length && !precacheStopped) await sleep(150)
  }
}

async function readJsonList(cache, url) {
  const cached = await cache.match(url)
  if (cached) {
    try {
      const data = await cached.clone().json()
      return Array.isArray(data) ? data : []
    } catch {
      return []
    }
  }
  if (precacheStopped) return []
  try {
    const response = await fetch(url)
    if (isRateLimited(response)) {
      precacheStopped = true
      return []
    }
    if (!response.ok) return []
    await cache.put(url, response.clone())
    const data = await response.json()
    return Array.isArray(data) ? data : []
  } catch {
    return []
  }
}

async function currentHashedAssets(cache) {
  const listed = await readJsonList(cache, '/precache-assets.json')
  const hashed = listed.filter((url) => typeof url === 'string' && url.startsWith('/assets/'))
  const page = (await cache.match('/index.html')) || (await cache.match('/'))
  if (!page) return hashed
  try {
    const html = await page.clone().text()
    const fromHtml = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((match) => match[1])
    return [...new Set([...hashed, ...fromHtml])]
  } catch {
    return hashed
  }
}

async function precacheInstall(cache) {
  const portraits = await readJsonList(cache, '/precache-images.json')
  await copyFromOldCaches(cache, [...SHELL, ...portraits])
  await fetchMissing(cache, SHELL)
  const assets = await currentHashedAssets(cache)
  await copyFromOldCaches(cache, assets)
  await fetchMissing(cache, assets)
  const page = (await cache.match('/index.html')) || (await cache.match('/'))
  if (page) {
    await cache.put('/index.html', page.clone())
    await cache.put('/', page.clone())
  }
}

async function warmPortraits() {
  const cache = await caches.open(CACHE)
  const portraits = await readJsonList(cache, '/precache-images.json')
  await copyFromOldCaches(cache, portraits)
  await fetchMissing(cache, portraits)
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(CACHE)
        await precacheInstall(cache)
      } catch {
        // A partial cache must not block install or the next navigation.
      }
      await self.skipWaiting()
    })(),
  )
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      try {
        const cache = await caches.open(CACHE)
        const portraits = await readJsonList(cache, '/precache-images.json')
        await copyFromOldCaches(cache, portraits)
      } catch {
        // Portrait copy is best-effort before old caches are removed.
      }
      const keys = await caches.keys()
      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)))
      await self.clients.claim()
      void warmPortraits()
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
        try {
          const fresh = await fetch(event.request)
          if (fresh.ok) {
            cache.put(event.request, fresh.clone())
            cache.put('/index.html', fresh.clone())
            cache.put('/', fresh.clone())
            return fresh
          }
        } catch {
          // Fall through to the cached page.
        }
        const fallback = cached || (await cache.match('/index.html')) || (await cache.match('/'))
        if (fallback) return fallback
        throw new Error('offline')
      }

      if (cached && isCacheFirst(url)) return cached

      try {
        const fresh = await fetch(event.request)
        if (fresh.ok) cache.put(event.request, fresh.clone())
        if (!fresh.ok && cached) return cached
        return fresh
      } catch {
        if (cached) return cached
        throw new Error('offline')
      }
    })(),
  )
})
