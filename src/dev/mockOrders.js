/**
 * DEV ONLY: sample orders for previewing the order pages and downloads.
 * Loaded only when import.meta.env.DEV (npm run dev); never part of the production build.
 * Shapes follow the Order object in api-doc.md (each item carries "downloads", null until ready).
 */
const DAY = 86_400_000
const ago = (days, hours = 0) => new Date(Date.now() - days * DAY - hours * 3_600_000).toISOString()

const P = {
  ebook: { product_id: 'DEMO-EBOOK', name: 'Sample Ebook: A Beginner’s Guide', brand: 'Ivana’s Store', image_url: null, unit_price: 299 },
  planner: { product_id: 'DEMO-PLANNER', name: 'Sample Printable Weekly Planner', brand: 'Ivana’s Store', image_url: null, unit_price: 149 },
}

const files = (list) => ({
  available: true,
  message: null,
  access_expires_at: null,
  download_limit_per_file: 5,
  files: list.map(([id, name, format, size_bytes, used]) => ({ id, name, format, size_bytes, downloads_used: used, downloads_left: 5 - used })),
})
const line = (p, downloads = null) => ({ ...p, quantity: 1, line_total: p.unit_price, downloads })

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
  order('DEMO-PAID', [
    line(P.ebook, files([['f_demo1', 'Beginners-Guide.pdf', 'PDF', 2_516_582, 1], ['f_demo2', 'Beginners-Guide.epub', 'EPUB', 1_153_434, 0]])),
    line(P.planner, files([['f_demo3', 'Weekly-Planner.zip', 'ZIP', 880_640, 5]])),
  ]),
  order('DEMO-PREPARING', [line(P.ebook)], { created_at: ago(0, 0), paid_at: ago(0, 0) }),
]

export const findMockOrder = (id) => MOCK_ORDERS.find((o) => o.id === id) || null
