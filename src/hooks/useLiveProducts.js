import { useEffect, useState } from 'react'
import { fetchProduct, stockNote } from '../lib/api'

/**
 * Bag and wishlist hold saved snapshots, so their stock can be stale.
 * This fetches the live product record for each id (cached for a minute)
 * so pages can show current stock and per-size availability.
 */
const TTL = 60_000
const cache = new Map() // id → { at, promise }

function getLive(id) {
  const hit = cache.get(id)
  if (hit && Date.now() - hit.at < TTL) return hit.promise
  const promise = fetchProduct(id).catch((err) => (err?.status === 404 || err?.isNotFound ? { gone: true } : null))
  cache.set(id, { at: Date.now(), promise })
  return promise
}

/** Map of id → live product (or { gone: true } if removed, or null if it couldn't be checked). */
export function useLiveProducts(ids, enabled = true) {
  const [live, setLive] = useState({})
  const key = [...new Set(ids)].sort().join('|')

  useEffect(() => {
    if (!enabled || !key) return
    let active = true
    const list = key.split('|')
    Promise.all(list.map((id) => getLive(id).then((p) => [id, p]))).then((entries) => {
      if (active) setLive(Object.fromEntries(entries))
    })
    return () => {
      active = false
    }
  }, [key, enabled])

  return live
}

/**
 * Stock state of a bag line from its live product.
 * Returns { soldOut, note } — note is shopper-facing text or null.
 */
export function lineStock(liveProduct, size) {
  if (!liveProduct) return { soldOut: false, note: null }
  if (liveProduct.gone) return { soldOut: true, note: 'No longer available' }
  if (!liveProduct.inStock) return { soldOut: true, note: 'Out of stock' }
  if (size && liveProduct.sizes?.length) {
    const s = liveProduct.sizes.find((x) => x.label === size)
    if (s && !s.available) return { soldOut: true, note: `Size ${size} is out of stock` }
  }
  return { soldOut: false, note: stockNote(liveProduct.stock) }
}
