/**
 * Admin API client (api-doc.md "Admin API"). Same origin: /api/admin/* is forwarded to
 * https://api.ivanas.store by vercel.json (production) and vite.config.js (dev), so the
 * HttpOnly admin cookie set at login is first-party on www.ivanas.store.
 */
const BACKEND = (import.meta.env.VITE_BACKEND_URL || '').replace(/\/+$/, '')
const BASE = `${BACKEND}/api/admin`

export class AdminError extends Error {
  constructor(message, status, data) {
    super(message)
    this.status = status
    this.data = data
  }
}

/** Fired on any 401 so the shell can show the sign-in page. */
export const SESSION_ENDED = 'ivanas-admin:session-ended'

function fail(status, data) {
  if (status === 401) window.dispatchEvent(new Event(SESSION_ENDED))
  const msg =
    data?.error ||
    (status === 423 ? 'Too many wrong passwords. The account is locked for 15 minutes.' : status ? `Request failed (${status})` : 'Couldn’t reach the server. Check your connection.')
  return new AdminError(msg, status, data)
}

/**
 * DEV ONLY sample mode: open /admin?demo in `npm run dev` to use src/dev/adminMock.js instead of the API.
 * The whole branch is removed from production builds.
 */
const demo = () => {
  if (!import.meta.env.DEV) return false
  if (new URLSearchParams(window.location.search).has('demo')) sessionStorage.setItem('ivanas.admin.demo', '1')
  return sessionStorage.getItem('ivanas.admin.demo') === '1'
}

export async function admin(path, { method = 'GET', body, signal, raw = false, headers = {} } = {}) {
  if (import.meta.env.DEV && demo()) {
    const { mockAdmin } = await import('../dev/adminMock.js')
    await new Promise((r) => setTimeout(r, 250))
    return structuredClone(mockAdmin(path, method, body))
  }
  let res
  try {
    res = await fetch(BASE + path, {
      method,
      signal,
      credentials: 'include',
      headers: raw ? headers : body !== undefined ? { 'Content-Type': 'application/json', ...headers } : headers,
      body: raw ? body : body !== undefined ? JSON.stringify(body) : undefined,
    })
  } catch (err) {
    if (err?.name === 'AbortError') throw err
    throw fail(0, null)
  }
  const data = await res.json().catch(() => null)
  if (!res.ok) throw fail(res.status, data)
  return data
}

/** Query string from an object, skipping empty values. */
export function qs(params) {
  const u = new URLSearchParams()
  for (const [k, v] of Object.entries(params)) if (v !== undefined && v !== null && v !== '') u.set(k, String(v))
  const s = u.toString()
  return s ? `?${s}` : ''
}

/**
 * Upload a file as the raw request body, with progress (0–1).
 * Product files need X-File-Name; images just the body. Resolves to the JSON reply.
 */
export function upload(path, file, { onProgress, fileNameHeader = false } = {}) {
  if (import.meta.env.DEV && demo()) {
    return new Promise((resolve) => {
      let v = 0
      const t = setInterval(() => {
        v = Math.min(1, v + 0.2)
        onProgress?.(v)
        if (v >= 1) clearInterval(t) || resolve(null)
      }, 200)
    })
  }
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest()
    xhr.open('POST', BASE + path)
    xhr.withCredentials = true
    if (file.type) xhr.setRequestHeader('Content-Type', file.type)
    if (fileNameHeader) xhr.setRequestHeader('X-File-Name', encodeURIComponent(file.name))
    xhr.upload.onprogress = (e) => e.lengthComputable && onProgress?.(e.loaded / e.total)
    xhr.onload = () => {
      let data = null
      try {
        data = JSON.parse(xhr.responseText)
      } catch {
        /* not JSON */
      }
      if (xhr.status >= 200 && xhr.status < 300) resolve(data)
      else reject(fail(xhr.status, data))
    }
    xhr.onerror = () => reject(fail(0, null))
    xhr.send(file)
  })
}

export const fileDownloadUrl = (fileId) => `${BASE}/files/${encodeURIComponent(fileId)}/download`

/* ---------------------------------------------------------------- formatting */

export const rupees = (n, digits = 0) =>
  n == null || Number.isNaN(Number(n))
    ? '–'
    : new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: digits }).format(Number(n))

export const count = (n) => (n == null ? '–' : new Intl.NumberFormat('en-IN').format(n))

export function bytes(n) {
  if (n == null) return '–'
  const u = ['B', 'KB', 'MB', 'GB']
  let i = 0
  let x = Number(n)
  while (x >= 1024 && i < u.length - 1) (x /= 1024), i++
  return `${i ? x.toFixed(x < 10 ? 1 : 0) : x} ${u[i]}`
}

export const dateShort = (v) => (v ? new Date(v).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) : '–')
export const dateTime = (v) =>
  v ? new Date(v).toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }) : '–'

export function ago(v) {
  if (!v) return '–'
  const s = (Date.now() - new Date(v).getTime()) / 1000
  if (s < 60) return 'just now'
  if (s < 3600) return `${Math.floor(s / 60)} min ago`
  if (s < 86400) return `${Math.floor(s / 3600)} h ago`
  if (s < 86400 * 30) return `${Math.floor(s / 86400)} d ago`
  return dateShort(v)
}

/** Unwrap { data } replies. */
export const unwrap = (r) => r?.data ?? r
