/**
 * DEV ONLY: sample orders for previewing the order pages and downloads.
 * Loaded only when import.meta.env.DEV (npm run dev); never part of the production build.
 * Shapes follow the proposed digital Order object (api-doc.md "Digital products").
 */
const DAY = 86_400_000
const ago = (days, hours = 0) => new Date(Date.now() - days * DAY - hours * 3_600_000).toISOString()
const inDays = (days) => new Date(Date.now() + days * DAY).toISOString()

const P = {
  ebook: { product_id: 'DEMO-EBOOK', name: 'Sample Ebook: A Beginner’s Guide', brand: 'Ivana’s Store', image_url: null, unit_price: 299 },
  planner: { product_id: 'DEMO-PLANNER', name: 'Sample Printable Weekly Planner', brand: 'Ivana’s Store', image_url: null, unit_price: 149 },
}

const line = (p) => ({ ...p, quantity: 1, line_total: p.unit_price })

function order(id, items, extra = {}) {
  const subtotal = items.reduce((n, i) => n + i.line_total, 0)
  return {
    id,
    status: 'paid',
    currency: 'INR',
    items,
    subtotal,
    discount: 0,
    total: subtotal,
    customer: { name: 'Sample Buyer', email: 'buyer@example.com', phone: '9876543210' },
    payments: [],
    payment_error: null,
    created_at: ago(1, 2),
    paid_at: ago(1, 2),
    ...extra,
  }
}

export const MOCK_ORDERS = [
  order('DEMO-PAID', [line(P.ebook), line(P.planner)], {
    downloads: [
      { name: 'Sample Ebook: A Beginner’s Guide', url: '#demo-download', format: 'pdf', file_size: '2.4 MB', expires_at: inDays(7) },
      { name: 'Sample Ebook: A Beginner’s Guide', url: '#demo-download', format: 'epub', file_size: '1.1 MB', expires_at: inDays(7) },
      { name: 'Sample Printable Weekly Planner', url: '#demo-download', format: 'pdf', file_size: '860 KB', expires_at: inDays(7) },
    ],
  }),
  order('DEMO-PREPARING', [line(P.ebook)], { created_at: ago(0, 0), paid_at: ago(0, 0) }),
]

export const findMockOrder = (id) => MOCK_ORDERS.find((o) => o.id === id) || null
