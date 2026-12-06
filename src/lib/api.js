/**
 * Product API service layer.
 * Endpoints (read-only, no auth, open CORS) — see api-doc.md:
 *   GET /products              ?limit(1–100)&offset&q&source&latest
 *   GET /products/{id}
 *   GET /products/{id}/reviews ?limit(1–100)&offset&has_images
 * Any field may be null (or [] / {} for lists). Nothing here invents values.
 */

export const API_BASE = (
  import.meta.env.VITE_API_BASE || 'https://ivanascrapper.lootmarket.store/api/v1'
).replace(/\/+$/, '')

export const MAX_LIMIT = 100

export class ApiError extends Error {
  constructor(message, status) {
    super(message)
    this.name = 'ApiError'
    this.status = status
  }
  get isNotFound() {
    return this.status === 404
  }
}

function buildUrl(path, params = {}) {
  const url = new URL(API_BASE + path)
  for (const [key, value] of Object.entries(params)) {
    if (value === undefined || value === null || value === '') continue
    url.searchParams.set(key, String(value))
  }
  return url.toString()
}

async function request(path, params, { signal } = {}) {
  let res
  try {
    res = await fetch(buildUrl(path, params), { signal, headers: { Accept: 'application/json' } })
  } catch (err) {
    if (err?.name === 'AbortError') throw err
    throw new ApiError('We couldn’t reach the store right now. Please check your connection.', 0)
  }
  let body = null
  try {
    body = await res.json()
  } catch {
    /* non-JSON body */
  }
  if (!res.ok) {
    throw new ApiError(body?.error || `Request failed (${res.status})`, res.status)
  }
  return body
}

/* ---------------------------------------------------------------- helpers */

const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null)
const str = (v) => (typeof v === 'string' && v.trim() ? v.trim() : null)

/** Parse "67% off" → 67, falling back to price / original_price when both exist. */
function discountPercent(raw, price, original) {
  const match = typeof raw === 'string' && raw.match(/(\d+(?:\.\d+)?)\s*%/)
  if (match) return Math.round(Number(match[1]))
  if (price != null && original != null && original > price) {
    return Math.round(((original - price) / original) * 100)
  }
  return null
}

/** Ordered list of candidate sources for one image: our saved copy, then the shop original. */
function imageSources(img) {
  if (!img) return []
  return [str(img.url), str(img.source_url)].filter(Boolean)
}

/**
 * Sizes come only from the detail response: a `size` string and `variants[]`
 * (shape not documented). We extract plain strings only and never invent sizes.
 */
function parseSizes(size, variants) {
  const out = []
  const push = (label, extra = {}) => {
    const v = str(label)
    if (!v) return
    const existing = out.find((x) => x.label.toLowerCase() === v.toLowerCase())
    if (existing) Object.assign(existing, extra)
    else out.push({ label: v, available: true, measurements: [], ...extra })
  }
  // Variants first: when present they carry per-size availability and measurements.
  if (Array.isArray(variants)) {
    for (const v of variants) {
      if (typeof v === 'string') push(v)
      else if (v && typeof v === 'object') {
        const measurements = Array.isArray(v.measurements)
          ? v.measurements
              .filter((m) => str(m?.name) && str(m?.displayText))
              .map((m) => ({ name: m.name.trim(), value: m.displayText.trim(), type: str(m.type) }))
          : []
        push(typeof v.label === 'string' ? v.label : v.size, { available: v.available !== false, measurements })
      }
    }
  }
  if (typeof size === 'string') size.split(/[,|/;]+/).forEach((s) => push(s))
  return out
}

// Internal catalogue codes that carry no meaning for a shopper.
const HIDDEN_SPECS = /(^|\s)id$|body or garment size|net quantity unit/i

function isInStock(availability) {
  if (!availability) return true // unknown → don't block the customer
  return !/out\s*of\s*stock|outofstock|sold\s*out|soldout|discontinued|unavailable/i.test(availability)
}

/**
 * Stock from the catalogue's `stock` object: { status: in_stock | few_left | out_of_stock, left }.
 * Falls back to the detail record's `availability` text. Unknown → treated as in stock.
 */
function parseStock(stock, availability) {
  const s = stock && typeof stock === 'object' ? stock : null
  let status = str(s?.status)?.toLowerCase()
  if (s?.out_of_stock === true) status = 'out_of_stock'
  else if (!status && s?.few_left === true) status = 'few_left'
  if (status !== 'in_stock' && status !== 'few_left' && status !== 'out_of_stock') {
    status = isInStock(availability) ? 'in_stock' : 'out_of_stock'
  }
  const left = num(s?.left)
  return { status, left: left != null && left > 0 ? Math.floor(left) : null }
}

/** Short shopper-facing stock note, or null when nothing needs saying. */
export function stockNote(stock) {
  if (stock?.status === 'out_of_stock') return 'Out of stock'
  if (stock?.status === 'few_left') return stock.left ? `Only ${stock.left} left` : 'Only a few left'
  return null
}

/** Normalise a list item or a detail record into one consistent product shape. */
export function normalizeProduct(raw) {
  if (!raw || typeof raw !== 'object') return null
  const price = num(raw.price)
  const originalPrice = num(raw.original_price)
  const discount = discountPercent(raw.discount, price, originalPrice)

  // List items carry `thumbnail`; detail records carry `images[]`.
  const images = []
  if (Array.isArray(raw.images)) {
    for (const img of raw.images) {
      const sources = imageSources(img)
      if (sources.length) images.push(sources)
    }
  }
  if (!images.length && str(raw.thumbnail)) images.push([raw.thumbnail])

  const specifications =
    raw.specifications && typeof raw.specifications === 'object' && !Array.isArray(raw.specifications)
      ? Object.entries(raw.specifications).filter(([k, v]) => str(k) && !HIDDEN_SPECS.test(k) && v != null && typeof v !== 'object' && String(v).trim())
      : []

  return {
    id: raw.id,
    name: str(raw.name),
    brand: str(raw.brand),
    price,
    originalPrice: originalPrice != null && price != null && originalPrice > price ? originalPrice : null,
    discount: discount && discount > 0 ? discount : null,
    currency: str(raw.currency) || 'INR',
    rating: num(raw.rating),
    ratingScale: num(raw.rating_scale) || 5,
    totalRatings: num(raw.total_ratings),
    totalReviews: num(raw.total_reviews_on_site),
    reviewsSaved: num(raw.reviews_saved),
    scrapedAt: str(raw.scraped_at),
    sourceWebsite: str(raw.source_website),
    images,
    // detail-only fields
    description: str(raw.description),
    category: str(raw.category),
    breadcrumbs: Array.isArray(raw.breadcrumbs) ? raw.breadcrumbs.map(str).filter(Boolean) : [],
    availability: str(raw.availability),
    stock: parseStock(raw.stock, str(raw.availability)),
    inStock: parseStock(raw.stock, str(raw.availability)).status !== 'out_of_stock',
    color: str(raw.color),
    material: str(raw.material),
    sizes: parseSizes(raw.size, raw.variants),
    seller: str(raw.seller?.name),
    specifications,
  }
}

/** A product is merchandisable in a grid only if it has a name. */
export const isDisplayable = (p) => Boolean(p && p.id && p.name)

/* ------------------------------------------------------------- endpoints */

export async function fetchProducts({ limit = 24, offset = 0, q, source, latest = true } = {}, opts) {
  const body = await request(
    '/products',
    { limit: Math.min(Math.max(1, limit), MAX_LIMIT), offset, q, source, latest: latest ? 'true' : undefined },
    opts,
  )
  const items = Array.isArray(body?.data) ? body.data.map(normalizeProduct).filter(Boolean) : []
  return {
    items,
    total: num(body?.total) ?? items.length,
    limit: num(body?.limit) ?? limit,
    offset: num(body?.offset) ?? offset,
  }
}

const PRODUCT_TTL = 60_000
const productCache = new Map() // id → { at, promise }

function loadProduct(id) {
  const hit = productCache.get(id)
  if (hit && Date.now() - hit.at < PRODUCT_TTL) return hit.promise
  const promise = request(`/products/${encodeURIComponent(id)}`, {}).then((body) => {
    const product = normalizeProduct(body?.data)
    if (!product) throw new ApiError('Product not found', 404)
    return product
  })
  promise.catch(() => productCache.delete(id)) // never cache failures
  productCache.set(id, { at: Date.now(), promise })
  return promise
}

/** One product. Requests are shared and cached for a minute (hover prefetch → product page). */
export async function fetchProduct(id, { signal } = {}) {
  if (!id) throw new ApiError('Missing product id', 400)
  const promise = loadProduct(id)
  if (!signal) return promise
  if (signal.aborted) throw new DOMException('Aborted', 'AbortError')
  return new Promise((resolve, reject) => {
    const onAbort = () => reject(new DOMException('Aborted', 'AbortError'))
    signal.addEventListener('abort', onAbort, { once: true })
    promise.then(resolve, reject).finally(() => signal.removeEventListener('abort', onAbort))
  })
}

/** Warm the product record and its first gallery images (e.g. on hover) so the product page opens fast. */
export function prefetchProduct(id) {
  loadProduct(id)
    .then((p) => p.images.slice(0, 2).forEach((sources) => {
      if (!sources[0]) return
      const img = new Image()
      img.referrerPolicy = 'no-referrer'
      img.src = sources[0]
    }))
    .catch(() => {})
}

export async function fetchReviews(id, { limit = 10, offset = 0, hasImages } = {}, opts) {
  const body = await request(
    `/products/${encodeURIComponent(id)}/reviews`,
    { limit: Math.min(Math.max(1, limit), MAX_LIMIT), offset, has_images: hasImages == null ? undefined : String(hasImages) },
    opts,
  )
  const items = Array.isArray(body?.data)
    ? body.data
        .map((r) => ({
          index: r?.index,
          text: str(r?.text),
          images: Array.isArray(r?.images) ? r.images.map(imageSources).filter((s) => s.length) : [],
        }))
        .filter((r) => r.text || r.images.length)
    : []
  return { items, total: num(body?.total) ?? items.length }
}
