/**
 * DEV ONLY — sample orders for previewing the order pages and tracking timeline.
 * Loaded only when import.meta.env.DEV (npm run dev); never part of the production build.
 * Shapes follow the backend Order object (api-doc.md, section C), including the proposed
 * shipping fields: fulfillment_status, shipped_at, out_for_delivery_at, delivered_at, tracking.
 */
const DAY = 86_400_000
const ago = (days, hours = 0) => new Date(Date.now() - days * DAY - hours * 3_600_000).toISOString()

const IMG = 'https://ivanascrapper.lootmarket.store/files'
const P = {
  kurtaSet: {
    product_id: '20261206-152424-ee55',
    name: 'TWINS LADY Women Ethnic Motifs Embroidered Regular Kurta with Trousers & With Dupatta',
    brand: 'TWINS LADY',
    image_url: `${IMG}/20261206-152424-ee55/images/product/5d8ca17a6adedc340eff-1200-q75.webp`,
    unit_price: 2568,
  },
  georgette: {
    product_id: '20261206-152325-d7fc',
    name: 'TWINS LADY Women Floral Embroidered Regular Thread Work Silk Georgette Kurta with Palazzos & With Dupatta',
    brand: 'TWINS LADY',
    image_url: `${IMG}/20261206-152325-d7fc/images/product/3d76eeaab9c015bdc7ae-1200-q75.webp`,
    unit_price: 2137,
  },
  lehenga: {
    product_id: '20261206-152204-3b78',
    name: 'KRYSAL Embroidered Semi-Stitched Lehenga & Unstitched Blouse With Dupatta',
    brand: 'KRYSAL',
    image_url: `${IMG}/20261206-152204-3b78/images/product/7740f2d7d6bd543f41e2-1200-q75.webp`,
    unit_price: 1559,
  },
  kurti: {
    product_id: '20261206-142233-2a60',
    name: 'TWINS LADY Women Ethnic Motifs Embroidered Tiered Thread Work Kurti with Palazzos',
    brand: 'TWINS LADY',
    image_url: `${IMG}/20261206-142233-2a60/images/product/f7b50182e291343e3b28-1200-q75.webp`,
    unit_price: 1200,
  },
}

const line = (p, size, quantity = 1) => ({ ...p, size, quantity, line_total: p.unit_price * quantity })

const ADDRESS = {
  name: 'Ananya Sharma',
  phone: '9876543210',
  line1: 'Flat 4B, Lotus Residency, 12 Park Street',
  line2: 'Near City Mall',
  city: 'Pune',
  state: 'Maharashtra',
  pincode: '411001',
  country: 'IN',
}

function order(id, items, { coupon, ...rest }) {
  const subtotal = items.reduce((n, i) => n + i.line_total, 0)
  const discount = coupon ? Math.round(subtotal * 0.1) : 0
  return {
    id,
    status: 'paid',
    currency: 'INR',
    items,
    subtotal,
    discount,
    coupon_code: coupon || null,
    shipping: 0,
    total: subtotal - discount,
    shipping_address: ADDRESS,
    payments: [],
    payment_error: null,
    tracking: null,
    shipped_at: null,
    out_for_delivery_at: null,
    delivered_at: null,
    ...rest,
  }
}

const TRACKING = { courier: 'Delhivery', number: 'DLV5521098734', url: 'https://www.delhivery.com/' }

export const MOCK_ORDERS = [
  order('DEMO-ORDERED', [line(P.kurtaSet, 'M')], {
    fulfillment_status: 'processing',
    created_at: ago(0, 3),
    paid_at: ago(0, 3),
  }),
  order('DEMO-SHIPPED', [line(P.georgette, 'L'), line(P.kurti, 'M', 2)], {
    coupon: 'WELCOME10',
    fulfillment_status: 'shipped',
    created_at: ago(3, 5),
    paid_at: ago(3, 5),
    shipped_at: ago(2, 1),
    tracking: TRACKING,
  }),
  order('DEMO-OUT-FOR-DELIVERY', [line(P.lehenga, 'Onesize')], {
    fulfillment_status: 'out_for_delivery',
    created_at: ago(8, 2),
    paid_at: ago(8, 2),
    shipped_at: ago(7, 4),
    out_for_delivery_at: ago(0, 2),
    tracking: { ...TRACKING, number: 'DLV5521077120' },
  }),
  order('DEMO-DELIVERED', [line(P.kurti, 'S'), line(P.kurtaSet, 'L')], {
    fulfillment_status: 'delivered',
    created_at: ago(14, 6),
    paid_at: ago(14, 6),
    shipped_at: ago(13, 2),
    out_for_delivery_at: ago(6, 9),
    delivered_at: ago(6, 3),
    tracking: { ...TRACKING, number: 'DLV5521011864' },
  }),
]

export const findMockOrder = (id) => MOCK_ORDERS.find((o) => o.id === id) || null
