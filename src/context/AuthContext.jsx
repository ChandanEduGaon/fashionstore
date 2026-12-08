import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { UNAUTHORIZED_EVENT, api, sessionHint, setSessionHint } from '../lib/http'

const AuthContext = createContext(null)

/** The backend returns the signed-in account as { customer: {...} }. */
const accountFrom = (d) => d?.customer ?? d?.user ?? null

/** GET /auth/me → account, or null when signed out (the backend answers 401 then). */
async function fetchAccount() {
  try {
    const account = accountFrom(await api('/auth/me'))
    setSessionHint(Boolean(account))
    return account
  } catch (err) {
    if (err?.status === 401) return null
    throw err
  }
}

/**
 * The account on page load. Skips the request when this browser is known to be signed out,
 * and shares one request between callers (React StrictMode runs effects twice in development).
 */
let startup = null
function loadAccountOnStart() {
  if (sessionHint() === '0') return Promise.resolve(null)
  startup ??= fetchAccount().finally(() => {
    startup = null
  })
  return startup
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let active = true
    loadAccountOnStart()
      .then((account) => active && setUser(account))
      .catch(() => active && setUser(null))
      .finally(() => active && setReady(true))
    return () => {
      active = false
    }
  }, [])

  // Any 401 from the backend (expired session, signed out in another tab) signs the user out here too.
  useEffect(() => {
    const onUnauthorized = () => setUser(null)
    window.addEventListener(UNAUTHORIZED_EVENT, onUnauthorized)
    return () => window.removeEventListener(UNAUTHORIZED_EVENT, onUnauthorized)
  }, [])

  const requestCode = useCallback((email) => api('/auth/otp/request', { method: 'POST', body: { email } }), [])
  const verifyCode = useCallback(async (email, code) => {
    const d = await api('/auth/otp/verify', { method: 'POST', body: { email, code } })
    // Use the account from the verify response if present, otherwise confirm the new session via /auth/me.
    const account = accountFrom(d) ?? (await fetchAccount())
    if (!account) throw new Error('Signed in, but the session could not be confirmed. Please try again.')
    setSessionHint(true)
    setUser(account)
    return account
  }, [])
  const logout = useCallback(async () => {
    await api('/auth/logout', { method: 'POST' }).catch(() => {})
    setSessionHint(false)
    setUser(null)
  }, [])

  const value = useMemo(() => ({ user, ready, requestCode, verifyCode, logout, setUser }), [user, ready, requestCode, verifyCode, logout])
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
