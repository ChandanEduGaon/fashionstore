import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { api } from '../lib/http'

const AuthContext = createContext(null)

/** The backend returns the signed-in account as { customer: {...} }. */
const accountFrom = (d) => d?.customer ?? d?.user ?? null

/** GET /auth/me → account, or null when signed out (the backend answers 401 then). */
async function fetchAccount() {
  try {
    return accountFrom(await api('/auth/me'))
  } catch (err) {
    if (err?.status === 401) return null
    throw err
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    let active = true
    fetchAccount()
      .then((account) => active && setUser(account))
      .catch(() => active && setUser(null))
      .finally(() => active && setReady(true))
    return () => {
      active = false
    }
  }, [])

  const requestCode = useCallback((email) => api('/auth/otp/request', { method: 'POST', body: { email } }), [])
  const verifyCode = useCallback(async (email, code) => {
    const d = await api('/auth/otp/verify', { method: 'POST', body: { email, code } })
    // Use the account from the verify response if present, otherwise confirm the new session via /auth/me.
    const account = accountFrom(d) ?? (await fetchAccount())
    if (!account) throw new Error('Signed in, but the session could not be confirmed. Please try again.')
    setUser(account)
    return account
  }, [])
  const logout = useCallback(async () => {
    await api('/auth/logout', { method: 'POST' }).catch(() => {})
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
