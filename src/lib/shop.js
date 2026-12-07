/**
 * Adapter between the store backend's format (snake_case, rupees; see api-doc.md
 * "Store backend API") and the shapes the checkout UI uses (camelCase, paise).
 */
import { api } from './http'
import { formatFileSize } from './api'

const paise = (rupees) => Math.round(Number(rupees || 0) * 100)

/** Bag lines → POST /api/checkout/quote "items". Order matters: item_errors refer to it by index. Digital: always 1 copy. */
export const toBackendItems = (cart) => cart.map((l) => ({ product_id: l.product.id }))

function fromQuote(d) {
  return {
    lines: (d?.items || []).map((i) => ({
      productId: i.product_id,
      name: i.name,
      brand: i.brand ?? null,
      image: i.image_url ?? null,
      quantity: i.quantity ?? 1,
      unitPaise: paise(i.unit_price),
      linePaise: paise(i.line_total ?? i.unit_price),
    })),
    unavailable: [],
    subtotalPaise: paise(d?.subtotal),
    discountPaise: paise(d?.discount),
    totalPaise: paise(d?.total),
    currency: d?.currency || 'INR',
    coupon: d?.coupon?.code ? { code: d.coupon.code, description: d.coupon.description ?? null } : null,
    message: d?.message ?? null,
  }
}

/** 400 { coupon_error } → the shopper-facing reason, else null. */
export const couponErrorOf = (err) => (err?.status === 400 && err?.data?.coupon_error) || null

/**
 * 400 { error, item_errors: [{ product_id, index?, error }] } → a quote with every problem listed,
 * e.g. "you already own this…" when a signed-in customer has bought the product before.
 */
function fromItemErrors(err, cart) {
  const list = err?.data?.item_errors
  if (err?.status !== 400 || !Array.isArray(list)) return null
  return {
    lines: [],
    unavailable: list.map((e) => {
      const line = cart.find((l) => l.product.id === e.product_id) ?? cart[e.index]
      return { key: line?.key ?? `item-${e.index}`, productId: line?.product.id ?? e.product_id, reason: e.error }
    }),
    subtotalPaise: 0,
    discountPaise: 0,
    totalPaise: 0,
    currency: 'INR',
  }
}

/**
 * Price the bag, optionally with a coupon. Item problems resolve to a quote listing them.
 * A coupon that no longer applies throws; read it with couponErrorOf(err).
 */
export async function quoteBag(cart, signal, couponCode) {
  const body = { items: toBackendItems(cart), ...(couponCode ? { coupon_code: couponCode } : {}) }
  try {
    return fromQuote(await api('/checkout/quote', { method: 'POST', body, signal }))
  } catch (err) {
    const q = fromItemErrors(err, cart)
    if (q) return q
    throw err
  }
}

/**
 * Validate a coupon against the bag (POST /api/checkout/coupon; sign-in optional).
 * Resolves to a quote including the discount; an invalid coupon throws — read it with couponErrorOf(err).
 */
export async function applyCoupon(code, cart) {
  return fromQuote(await api('/checkout/coupon', { method: 'POST', body: { coupon_code: code, items: toBackendItems(cart) } }))
}

/**
 * Create the order + Cashfree session. Throws with err.quote when bag items have problems.
 * Digital orders send the buyer's contact details only, no delivery address (api-doc.md "Digital products").
 */
export async function placeOrder(cart, customer, couponCode) {
  try {
    const r = await api('/checkout', {
      method: 'POST',
      body: { items: toBackendItems(cart), customer, ...(couponCode ? { coupon_code: couponCode } : {}) },
    })
    // → { order, payment: { mode, payment_session_id } }
    const paymentSessionId = r?.payment?.payment_session_id ?? r?.payment_session_id ?? r?.paymentSessionId
    const orderId = r?.order?.id ?? r?.order_id ?? r?.orderId
    const mode = r?.payment?.mode ?? r?.mode ?? r?.cashfree_mode
    if (!paymentSessionId) {
      console.error('[checkout] unexpected /api/checkout response', r)
      throw new Error('The payment could not be started. Please try again.')
    }
    return { paymentSessionId, orderId, mode }
  } catch (err) {
    const q = fromItemErrors(err, cart)
    if (q) err.quote = q
    throw err
  }
}

/**
 * An item's downloads (null until paid):
 * { available, message, access_expires_at, download_limit_per_file,
 *   files: [{ id, name, format, size_bytes, downloads_used, downloads_left }] }
 */
function fromDownloads(d) {
  if (!d || typeof d !== 'object') return null
  return {
    available: d.available !== false,
    message: d.message ?? null,
    accessExpiresAt: d.access_expires_at ?? null,
    limitPerFile: d.download_limit_per_file ?? null,
    files: (Array.isArray(d.files) ? d.files : [])
      .filter((f) => f?.id)
      .map((f) => ({
        id: f.id,
        name: f.name || 'Download',
        format: f.format ? String(f.format).toUpperCase() : null,
        size: formatFileSize(f.size_bytes),
        used: f.downloads_used ?? null,
        left: f.downloads_left ?? null, // null = unlimited
      })),
  }
}

/** Backend order (snake_case, rupees) → the shape the order pages use. */
export function fromOrder(o) {
  if (!o) return null
  const c = o.customer || o.shipping_address || o.address || {}
  return {
    id: o.id,
    status: o.status,
    createdAt: o.created_at ?? o.createdAt,
    paidAt: o.paid_at ?? null,
    items: (o.items || []).map((i) => ({
      productId: i.product_id,
      name: i.name,
      brand: i.brand ?? null,
      image: i.image_url ?? null,
      quantity: i.quantity ?? 1,
      unitPaise: paise(i.unit_price),
      linePaise: paise(i.line_total ?? i.unit_price),
      downloads: fromDownloads(i.downloads),
    })),
    subtotalPaise: paise(o.subtotal),
    discountPaise: paise(o.discount),
    couponCode: o.coupon_code ?? null,
    totalPaise: paise(o.total),
    name: c.name ?? null,
    phone: c.phone ?? null,
    email: c.email ?? o.email ?? null,
    // payment_error is a technical provider message; it is logged, not shown to customers.
    paymentError: o.payment_error ?? null,
    isDemo: Boolean(o.__demo),
  }
}

/** DEV ONLY: sample orders (src/dev/mockOrders.js). The branch is removed from production builds. */
export const isDemoOrderId = (id) => import.meta.env.DEV && typeof id === 'string' && id.startsWith('DEMO-')
const loadMocks = () => (import.meta.env.DEV ? import('../dev/mockOrders.js') : Promise.resolve(null))

export async function fetchOrders(signal) {
  const d = await api('/orders', { signal })
  const real = (d?.data ?? d?.orders ?? []).map(fromOrder)
  if (!import.meta.env.DEV) return real
  const mocks = await loadMocks()
  return [...real, ...mocks.MOCK_ORDERS.map((o) => fromOrder({ ...o, __demo: true }))]
}

export async function fetchOrder(id, signal) {
  if (isDemoOrderId(id)) {
    const mock = (await loadMocks()).findMockOrder(id)
    if (!mock) throw Object.assign(new Error('Order not found'), { status: 404 })
    return fromOrder({ ...mock, __demo: true })
  }
  const d = await api(`/orders/${encodeURIComponent(id)}?refresh=1`, { signal })
  return fromOrder(d?.data ?? d?.order ?? d)
}

/**
 * One download: POST /api/orders/{order_id}/downloads { file_id } → { url, expires_in_seconds, downloads_left }.
 * The URL works once, for 5 minutes: request a new one on every click and never store it.
 * Errors (limit reached, access ended…) are 403 { error }.
 */
export async function requestDownload(orderId, fileId) {
  if (isDemoOrderId(orderId)) return { url: '#demo-download', downloadsLeft: null } // dev sample: no real file
  const r = await api(`/orders/${encodeURIComponent(orderId)}/downloads`, { method: 'POST', body: { file_id: fileId } })
  if (!r?.url) throw new Error('The download couldn’t be started. Please try again.')
  return { url: r.url, downloadsLeft: r.downloads_left ?? null }
}

/** GET /api/library: everything the signed-in customer owns, newest first. */
export async function fetchLibrary(signal) {
  const d = await api('/library', { signal })
  const rows = d?.data ?? []
  if (import.meta.env.DEV) {
    // Sample purchases from the dev-only mock orders.
    const mocks = await loadMocks()
    for (const o of mocks.MOCK_ORDERS)
      for (const i of o.items)
        if (i.downloads) rows.push({ order_id: o.id, product_id: i.product_id, name: i.name, image_url: i.image_url, purchased_at: o.paid_at, downloads: i.downloads })
  }
  return rows.map((x) => ({
    orderId: x.order_id,
    productId: x.product_id,
    name: x.name,
    image: x.image_url ?? null,
    purchasedAt: x.purchased_at ?? null,
    downloads: fromDownloads(x.downloads),
  }))
}
