/**
 * Client for your store backend (see api-doc.md, "Store backend API").
 * Normally VITE_BACKEND_URL is empty: requests go to /api on the site's own domain
 * (https://www.ivanas.store), which vercel.json / vite.config.js forward to the backend.
 */
const BACKEND = (import.meta.env.VITE_BACKEND_URL || '').replace(/\/+$/, '')

export class HttpError extends Error {
  constructor(message, status, data) {
    super(message)
    this.status = status
    this.data = data
  }
}

export async function api(path, { method = 'GET', body, signal } = {}) {
  let res
  try {
    res = await fetch(`${BACKEND}/api${path}`, {
      method,
      signal,
      credentials: 'include', // send the session cookie, also cross-origin
      headers: body ? { 'Content-Type': 'application/json' } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch (err) {
    if (err?.name === 'AbortError') throw err
    throw new HttpError('We couldn’t reach the store. Please check your connection.', 0)
  }
  const data = await res.json().catch(() => null)
  if (!res.ok) throw new HttpError(data?.error || 'Something went wrong. Please try again.', res.status, data)
  return data
}

/** Only allow same-site relative redirects (prevents open redirects via ?next=). */
export const safeNext = (next, fallback = '/account') =>
  typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') ? next : fallback
