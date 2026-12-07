/**
 * Readers for admin API objects. The spec names the fields but not every nesting,
 * so each reader accepts the likely spellings and never throws on a missing one.
 */

/** { name, email, phone } of an order, from customer / user / address / top-level fields. */
export function orderCustomer(o) {
  const c = o?.customer || o?.user || {}
  const a = o?.address || o?.shipping_address || {}
  return {
    id: c.id ?? o?.customer_id ?? o?.user_id ?? null,
    name: c.name || a.name || o?.name || null,
    email: c.email || o?.email || null,
    phone: c.phone || a.phone || o?.phone || null,
  }
}

const imgUrl = (img) => (typeof img === 'string' ? img : img?.url || img?.src || null)

/** Main image URL of a product (first image, else thumbnail). */
export const productImage = (p) => imgUrl(p?.images?.[0]) || p?.thumbnail || null

/** A product's images as [{ name, url, alt }]. */
export const productImages = (p) =>
  (Array.isArray(p?.images) ? p.images : [])
    .map((img) => ({ name: img?.name || img?.file || imgUrl(img)?.split('/').pop(), url: imgUrl(img), alt: img?.alt || '' }))
    .filter((i) => i.url)

/** A product's files as [{ id, name, format, size, createdAt }]. */
export const productFiles = (p) =>
  (Array.isArray(p?.files) ? p.files : []).map((f) => ({
    id: f.id,
    name: f.name || f.file_name || 'File',
    format: (f.format || f.name?.split('.').pop() || '').toUpperCase() || null,
    size: f.size_bytes ?? f.size ?? null,
    createdAt: f.created_at ?? f.uploaded_at ?? null,
  }))

/** Entries of a download log row: { at, ip, device, file }. */
export const logEntry = (e) => ({
  at: e?.at || e?.time || e?.created_at || e?.downloaded_at || null,
  ip: e?.ip || e?.ip_address || null,
  device: e?.device || e?.user_agent || null,
  file: e?.file || e?.file_name || e?.name || e?.file_id || null,
  product: e?.product || e?.product_name || null,
})

/** Short device text from a user-agent string. */
export function deviceLabel(ua) {
  if (!ua) return '–'
  if (ua.length < 40) return ua
  const os = /Windows/i.test(ua) ? 'Windows' : /Android/i.test(ua) ? 'Android' : /iPhone|iPad|iOS/i.test(ua) ? 'iOS' : /Mac OS/i.test(ua) ? 'macOS' : /Linux/i.test(ua) ? 'Linux' : 'Other'
  const br = /Edg\//.test(ua) ? 'Edge' : /OPR\//.test(ua) ? 'Opera' : /Chrome\//.test(ua) ? 'Chrome' : /Firefox\//.test(ua) ? 'Firefox' : /Safari\//.test(ua) ? 'Safari' : 'Browser'
  return `${br} on ${os}`
}
