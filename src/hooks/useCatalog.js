import { useEffect, useState } from 'react'
import { fetchProducts, MAX_LIMIT } from '../lib/api'
import { displayable } from '../lib/merchandising'

/**
 * One shared fetch of the latest catalogue (max page size), cached for the
 * session and reused by every home-page merchandising section.
 */
let cache = null // { promise, result }

function load() {
  if (!cache) {
    const entry = { result: null }
    entry.promise = fetchProducts({ limit: MAX_LIMIT, latest: true })
      .then((r) => (entry.result = { items: displayable(r.items), total: r.total }))
      .catch((err) => {
        cache = null // allow retry
        throw err
      })
    cache = entry
  }
  return cache.promise
}

export function useCatalog() {
  const [state, setState] = useState(() =>
    cache?.result ? { data: cache.result, error: null, loading: false } : { data: null, error: null, loading: true },
  )
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    let active = true
    if (cache?.result) return
    setState({ data: null, error: null, loading: true })
    load()
      .then((data) => active && setState({ data, error: null, loading: false }))
      .catch((error) => active && setState({ data: null, error, loading: false }))
    return () => {
      active = false
    }
  }, [nonce])

  return { ...state, reload: () => setNonce((n) => n + 1) }
}
