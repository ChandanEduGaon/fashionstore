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

/*
 * Session hint. The session cookie is HttpOnly, so the page can't see whether one exists.
 * This flag remembers the last known state so a signed-out visitor never sends GET /auth/me
 * (which would only answer 401 and log a red error in the console).
 *   '1' = signed in, '0' = signed out, missing = unknown (check once).
 */
const HINT_KEY = 'ivs_session'
export const UNAUTHORIZED_EVENT = 'ivs:unauthorized'

export function sessionHint() {
  try {
    return localStorage.getItem(HINT_KEY)
  } catch {
    return null
  }
}

export function setSessionHint(signedIn) {
  try {
    localStorage.setItem(HINT_KEY, signedIn ? '1' : '0')
  } catch {
    /* storage blocked: we just check with the backend each visit */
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
  if (res.status === 401) {
    // Session missing or expired: remember it, and let AuthContext sign the user out of the UI.
    setSessionHint(false)
    window.dispatchEvent(new Event(UNAUTHORIZED_EVENT))
  }
  if (!res.ok) throw new HttpError(data?.error || 'Something went wrong. Please try again.', res.status, data)
  return data
}

/** Only allow same-site relative redirects (prevents open redirects via ?next=). */
export const safeNext = (next, fallback = '/account') =>
  typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') ? next : fallback
