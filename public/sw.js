/*
 * Product-image cache.
 * The image server sends no caching headers, so browsers re-download every
 * product photo on every visit. Image filenames are content-hashed
 * (…/f7b50182e291343e3b28-1200-q75.webp), so a URL never changes content:
 * serve them cache-first and keep the most recent MAX_ENTRIES.
 * Only product images are touched; everything else goes to the network as usual.
 */
const CACHE = 'ivs-product-images-v2'
const MAX_ENTRIES = 250
const IMAGE_HOSTS = ['api.ivanas.store', 'ivanascrapper.lootmarket.store']

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => {
  event.waitUntil(
    (async () => {
      for (const name of await caches.keys()) {
        if (name.startsWith('ivs-product-images-') && name !== CACHE) await caches.delete(name)
      }
      await self.clients.claim()
    })(),
  )
})

function isProductImage(request) {
  if (request.method !== 'GET') return false
  const url = new URL(request.url)
  return IMAGE_HOSTS.includes(url.hostname) && url.pathname.startsWith('/files/') && /\.(webp|jpe?g|png|avif)$/i.test(url.pathname)
}

async function trim(cache) {
  const keys = await cache.keys()
  for (let i = 0; i < keys.length - MAX_ENTRIES; i++) await cache.delete(keys[i])
}

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (!isProductImage(request)) return

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE)
      const hit = await cache.match(request.url)
      if (hit) return hit
      const response = await fetch(request)
      // <img> requests are no-cors, so responses are opaque (status 0); cache those and real 200s only.
      if (response.ok || response.type === 'opaque') {
        event.waitUntil(cache.put(request.url, response.clone()).then(() => trim(cache)))
      }
      return response
    })(),
  )
})
