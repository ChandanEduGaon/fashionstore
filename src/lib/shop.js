/**
 * Adapter between the store backend's format (snake_case, rupees; see api-doc.md
 * "Store backend API") and the shapes the checkout UI uses (camelCase, paise).
 */
import { api } from './http'

const paise = (rupees) => Math.round(Number(rupees || 0) * 100)

/** Bag lines → POST /api/checkout/quote "items". Order matters: item_errors refer to it by index. */
export const toBackendItems = (cart) =>
  cart.map((l) => ({ product_id: l.product.id, size: l.size || undefined, quantity: l.quantity }))

function fromQuote(d) {
  return {
    lines: (d?.items || []).map((i) => ({
      productId: i.product_id,
      name: i.name,
      brand: i.brand ?? null,
      image: i.image_url ?? null,
      size: i.size ?? null,
      quantity: i.quantity,
      unitPaise: paise(i.unit_price),
      linePaise: paise(i.line_total),
    })),
    unavailable: [],
    subtotalPaise: paise(d?.subtotal),
    shippingPaise: paise(d?.shipping),
    totalPaise: paise(d?.total),
    currency: d?.currency || 'INR',
    freeShippingThresholdPaise: null, // not provided by the backend
  }
}

/** 400 { error, item_errors: [{ index, product_id, error }] } → a quote with every problem listed. */
function fromItemErrors(err, cart) {
  const list = err?.data?.item_errors
  if (err?.status !== 400 || !Array.isArray(list)) return null
  return {
    lines: [],
    unavailable: list.map((e) => {
      const line = cart[e.index]
      return { key: line?.key ?? `item-${e.index}`, productId: line?.product.id ?? e.product_id, size: line?.size ?? null, reason: e.error }
    }),
    subtotalPaise: 0,
    shippingPaise: 0,
    totalPaise: 0,
    currency: 'INR',
    freeShippingThresholdPaise: null,
  }
}

/** Price the bag. Item problems resolve to a quote listing them (not an exception). */
export async function quoteBag(cart, signal) {
  try {
    return fromQuote(await api('/checkout/quote', { method: 'POST', body: { items: toBackendItems(cart) }, signal }))
  } catch (err) {
    const q = fromItemErrors(err, cart)
    if (q) return q
    throw err
  }
}

/** Create the order + Cashfree session. Throws with err.quote when bag items have problems. */
export async function placeOrder(cart, address) {
  try {
    const r = await api('/checkout', { method: 'POST', body: { items: toBackendItems(cart), address } })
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

/** Backend order (snake_case, rupees) → the shape the order pages use. */
export function fromOrder(o) {
  if (!o) return null
  const a = o.shipping_address || o.address || {}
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
      size: i.size ?? null,
      quantity: i.quantity,
      unitPaise: paise(i.unit_price),
      linePaise: paise(i.line_total ?? i.unit_price * i.quantity),
    })),
    subtotalPaise: paise(o.subtotal),
    shippingPaise: paise(o.shipping),
    totalPaise: paise(o.total),
    name: a.name,
    phone: a.phone,
    address: { line1: a.line1, line2: a.line2, city: a.city, state: a.state, pincode: a.pincode },
    // payment_error is a technical provider message; it is logged, not shown to customers.
    paymentError: o.payment_error ?? null,
  }
}

export const fetchOrders = (signal) => api('/orders', { signal }).then((d) => (d?.data ?? d?.orders ?? []).map(fromOrder))
export const fetchOrder = (id, signal) =>
  api(`/orders/${encodeURIComponent(id)}?refresh=1`, { signal }).then((d) => fromOrder(d?.data ?? d?.order ?? d))
