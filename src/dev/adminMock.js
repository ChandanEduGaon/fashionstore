/**
 * DEV ONLY: sample admin data so the panel can be previewed without a backend.
 * Turned on by opening /admin?demo in `npm run dev`; never part of the production build.
 */
const DAY = 86_400_000
const ago = (d, h = 0) => new Date(Date.now() - d * DAY - h * 3_600_000).toISOString()
const img = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=600&q=70`

const products = [
  {
    id: 'p_1', slug: 'beginners-guide-to-investing', name: 'The Beginner’s Guide to Investing', brand: 'Ivana', category: 'Ebooks', status: 'published', featured: true,
    price: 499, original_price: 999, short_description: 'Plain-English steps to start investing with confidence.', description: 'Chapter by chapter, from saving to your first SIP.\n\nIncludes worksheets.',
    tags: ['finance', 'beginner'], specifications: { Pages: '142', Language: 'English' }, download_limit: 5, access_days: null, watermark_pdf: true, sort_order: 1,
    images: [{ name: 'cover.webp', url: img('1512820790803-83ca734da794') }, { name: 'inside.webp', url: img('1455390582262-044cdead277a') }],
    files: [{ id: 'f_1', name: 'Beginners-Guide.pdf', format: 'PDF', size_bytes: 6_291_456, created_at: ago(20) }, { id: 'f_2', name: 'Worksheets.zip', format: 'ZIP', size_bytes: 2_097_152, created_at: ago(20) }],
    sold: 38, revenue: 18962, created_at: ago(40), updated_at: ago(2),
  },
  {
    id: 'p_2', slug: 'weekly-planner', name: 'Printable Weekly Planner 2027', brand: 'Ivana’s Store', category: 'Planners & Printables', status: 'published', featured: false,
    price: 149, original_price: null, tags: ['planner'], specifications: {}, download_limit: null, access_days: 365,
    images: [{ name: 'planner.webp', url: img('1517842645767-c639042777db') }], files: [{ id: 'f_3', name: 'Planner-2027.pdf', format: 'PDF', size_bytes: 1_048_576 }],
    sold: 61, revenue: 9089, created_at: ago(30), updated_at: ago(5),
  },
  {
    id: 'p_3', slug: 'resume-template-kit', name: 'Resume Template Kit', brand: 'Ivana’s Store', category: 'Templates', status: 'draft', featured: false,
    price: 299, original_price: 599, tags: [], specifications: {}, images: [], files: [], sold: 0, revenue: 0, created_at: ago(1), updated_at: ago(0, 3),
  },
]

const customer = (i) => [
  { id: 'u_1', name: 'Asha Rao', email: 'asha@example.com', phone: '9876543210' },
  { id: 'u_2', name: 'Rohan Mehta', email: 'rohan@example.com', phone: '9812345678' },
  { id: 'u_3', name: null, email: 'kavya.s@example.com', phone: null },
][i % 3]

const orders = Array.from({ length: 26 }, (_, i) => {
  const status = i % 9 === 4 ? 'pending_payment' : i % 11 === 6 ? 'payment_failed' : i === 13 ? 'refunded' : 'paid'
  const p = products[i % 2]
  const at = ago(Math.floor(i * 1.1), (i * 5) % 24)
  return {
    id: `ORD-202612${String(7 - Math.floor(i / 4)).padStart(2, '0')}-${(0xa1b2 + i * 977).toString(16).toUpperCase()}`,
    status, created_at: at, paid_at: status === 'paid' ? at : null, customer: customer(i), coupon_code: i % 5 === 0 ? 'WELCOME10' : null,
    items: [{ product_id: p.id, name: p.name, unit_price: p.price, line_total: p.price, downloads: status === 'paid' ? { available: true, download_limit_per_file: p.download_limit, files: p.files.map((f, j) => ({ ...f, downloads_used: (i + j) % 4, downloads_left: p.download_limit ? p.download_limit - ((i + j) % 4) : null })) } : null }],
    subtotal: p.price, discount: i % 5 === 0 ? Math.round(p.price * 0.1) : 0, total: i % 5 === 0 ? Math.round(p.price * 0.9) : p.price,
    payments: [{ id: `pay_${i}`, amount: p.price, status: status === 'paid' ? 'SUCCESS' : 'FAILED', method: 'UPI', created_at: at }],
    download_log: status === 'paid' ? [{ at: ago(0, 2), ip: '49.36.112.8', device: 'Mozilla/5.0 (Linux; Android 14) AppleWebKit/537.36 Chrome/131.0 Mobile Safari/537.36', file: p.files[0]?.name }] : [],
  }
})

const coupons = [
  { id: 'c_1', code: 'WELCOME10', description: '10% off your first order', discount_type: 'percent', discount_value: 10, max_discount: 200, min_order: null, usage_limit: null, per_customer_limit: 1, active: true, used: 5 },
  { id: 'c_2', code: 'DIWALI150', description: '₹150 off', discount_type: 'flat', discount_value: 150, min_order: 499, starts_at: ago(30), expires_at: ago(10), usage_limit: 100, per_customer_limit: 1, active: true, used: 41 },
]

const users = [0, 1, 2].map((i) => ({ ...customer(i), orders: 9 - i * 2, paid_orders: 8 - i * 2, total_spent: 3200 - i * 900, last_purchase_at: ago(i), created_at: ago(60 - i * 10), last_login_at: ago(0, i + 1) }))

const byStatus = orders.reduce((m, o) => ((m[o.status] = (m[o.status] || 0) + 1), m), {})
const summary = { by_status: byStatus, paid_total: orders.filter((o) => o.status === 'paid').reduce((n, o) => n + o.total, 0), customers: users.length }

/** Resolve a mock reply for an admin API call. */
export function mockAdmin(path, method = 'GET', body) {
  const [p, query = ''] = path.split('?')
  const q = Object.fromEntries(new URLSearchParams(query))
  const seg = p.split('/').filter(Boolean).map(decodeURIComponent)
  const find = (list, id) => list.find((x) => x.id === id)

  if (seg[0] === 'auth') return { admin: { email: 'ivana@ivanas.store', name: 'Ivana', role: 'owner' }, ok: true }
  if (seg[0] === 'products') {
    if (!seg[1]) {
      if (method === 'POST') {
        const np = { id: `p_${Date.now()}`, status: 'draft', images: [], files: [], tags: [], specifications: {}, sold: 0, revenue: 0, created_at: new Date().toISOString(), ...body }
        products.unshift(np)
        return { data: np }
      }
      return { data: products }
    }
    const prod = find(products, seg[1])
    if (method === 'PATCH') Object.assign(prod, body)
    if (method === 'DELETE' && seg[2] === 'images') prod.images = prod.images.filter((x) => x.name !== seg[3])
    if (method === 'DELETE' && seg[2] === 'files') prod.files = prod.files.filter((x) => x.id !== seg[3])
    if (method === 'DELETE' && !seg[2]) return { data: { ...prod, status: prod.sold ? 'archived' : 'deleted' } }
    return { data: prod }
  }
  if (seg[0] === 'orders') {
    if (!seg[1]) {
      let list = orders
      if (q.status) list = list.filter((o) => o.status === q.status)
      if (q.q) list = list.filter((o) => JSON.stringify(o).toLowerCase().includes(q.q.toLowerCase()))
      const off = Number(q.offset) || 0
      return { data: list.slice(off, off + (Number(q.limit) || 50)), total: list.length, summary }
    }
    return { data: find(orders, seg[1]) }
  }
  if (seg[0] === 'users') {
    if (!seg[1]) return { data: users, total: users.length }
    const u = find(users, seg[1])
    return { data: { ...u, orders: orders.filter((o) => o.customer.id === u.id).slice(0, 8), download_count: 14 } }
  }
  if (seg[0] === 'coupons') {
    if (!seg[1] && method === 'POST') {
      const c = { id: `c_${Date.now()}`, used: 0, ...body }
      coupons.unshift(c)
      return { data: c }
    }
    if (!seg[1]) return { data: coupons }
    const c = find(coupons, seg[1])
    if (method === 'PATCH') Object.assign(c, body)
    return { data: c }
  }
  return { ok: true }
}
