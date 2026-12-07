/**
 * Adapter between the store backend's format (snake_case, rupees; see api-doc.md
 * "Store backend API") and the shapes the checkout UI uses (camelCase, paise).
 */
import { api } from './http'

const paise = (rupees) => Math.round(Number(rupees || 0) * 100)

/** Bag lines → POST /api/checkout/quote "items". Order matters: item_errors refer to it by index. Digital: always 1 copy. */
export const toBackendItems = (cart) => cart.map((l) => ({ product_id: l.product.id, quantity: 1 }))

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

/** 400 { error, item_errors: [{ index, product_id, error }] } → a quote with every problem listed. */
function fromItemErrors(err, cart) {
  const list = err?.data?.item_errors
  if (err?.status !== 400 || !Array.isArray(list)) return null
  return {
    lines: [],
    unavailable: list.map((e) => {
      const line = cart[e.index]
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
    const paymentSessionId = r?.payment_session_id ?? r?.paymentSessionId ?? r?.payment?.payment_session_id
    const orderId = r?.order_id ?? r?.orderId ?? r?.order?.id
    const mode = r?.mode ?? r?.cashfree_mode ?? r?.environment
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
 * Downloads of a paid order: order.downloads[], or a download_url on each item (api-doc.md "Digital products").
 * Each → { name, url, format, size, expiresAt }.
 */
function fromDownloads(o) {
  const list = Array.isArray(o.downloads) ? o.downloads : []
  const fromItems = (o.items || [])
    .filter((i) => i?.download_url)
    .map((i) => ({ name: i.name, url: i.download_url, format: i.format, file_size: i.file_size, expires_at: i.download_expires_at }))
  return [...list, ...fromItems]
    .filter((d) => d && typeof d.url === 'string' && d.url)
    .map((d) => ({
      name: d.name || d.file_name || 'Download',
      url: d.url,
      format: d.format ? String(d.format).toUpperCase() : null,
      size: typeof d.file_size === 'string' ? d.file_size : null,
      expiresAt: d.expires_at ?? null,
    }))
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
    })),
    subtotalPaise: paise(o.subtotal),
    discountPaise: paise(o.discount),
    couponCode: o.coupon_code ?? null,
    totalPaise: paise(o.total),
    name: c.name ?? null,
    phone: c.phone ?? null,
    email: c.email ?? o.email ?? null,
    downloads: fromDownloads(o),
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
