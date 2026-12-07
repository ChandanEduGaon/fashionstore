import { createContext, useCallback, useContext, useEffect, useState } from 'react'
import { admin, SESSION_ENDED } from './api'

const Ctx = createContext(null)

/** Admin session: GET /auth/me on load; any 401 anywhere signs the panel out. */
export function AdminAuthProvider({ children }) {
  const [state, setState] = useState({ admin: null, ready: false })

  useEffect(() => {
    let active = true
    admin('/auth/me')
      .then((r) => active && setState({ admin: r?.admin ?? null, ready: true }))
      .catch(() => active && setState({ admin: null, ready: true }))
    const onEnd = () => setState((s) => (s.admin ? { admin: null, ready: true, expired: true } : s))
    window.addEventListener(SESSION_ENDED, onEnd)
    return () => {
      active = false
      window.removeEventListener(SESSION_ENDED, onEnd)
    }
  }, [])

  const login = useCallback(async (email, password) => {
    const r = await admin('/auth/login', { method: 'POST', body: { email, password } })
    setState({ admin: r?.admin ?? { email }, ready: true })
  }, [])

  const logout = useCallback(async () => {
    await admin('/auth/logout', { method: 'POST' }).catch(() => {})
    setState({ admin: null, ready: true })
  }, [])

  return <Ctx.Provider value={{ ...state, login, logout }}>{children}</Ctx.Provider>
}

export const useAdminAuth = () => useContext(Ctx)
