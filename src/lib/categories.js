import { useEffect, useState } from 'react'
import { fetchCategories } from './api'

/**
 * Categories come from GET /api/v1/categories → [{ name, product_count }].
 * The category name is also its URL value: /shop?category=<name>, passed to the API as ?category=<name>.
 * Each is shaped { slug, title, blurb, art, count } for the pages that list them.
 */

// Hand-drawn scene per category (src/components/ui/Sketch.jsx), picked by words in its name.
const ART = [
  [/e-?books?|books?|novel|read/i, 'ebooks'],
  [/guide|pdf|workbook|handbook|course|notes|study/i, 'guides'],
  [/template|kit|canva|notion|sheet|resume/i, 'templates'],
  [/planner|printable|journal|tracker|worksheet|checklist|kids/i, 'printables'],
  [/bundle|pack|collection/i, 'bundles'],
]
const FALLBACK = ['ebooks', 'guides', 'templates', 'printables', 'bundles']

export const categoryPath = (name) => `/shop?category=${encodeURIComponent(name)}`

export function toCategory(name, count = null, index = 0) {
  const art = ART.find(([re]) => re.test(name))?.[1] ?? FALLBACK[index % FALLBACK.length]
  const blurb = count == null ? null : `${count} ${count === 1 ? 'product' : 'products'}`
  return { slug: name, title: name, blurb, art, count }
}

let cache = null // { promise, list }

function load() {
  if (!cache) {
    const entry = { list: null }
    entry.promise = fetchCategories()
      .then((rows) => (entry.list = rows.filter((c) => c.count !== 0).map((c, i) => toCategory(c.name, c.count, i))))
      .catch((err) => {
        cache = null // allow a retry on the next mount
        throw err
      })
    cache = entry
  }
  return cache.promise
}

/** { list, loaded }: the store's categories, shared and cached per visit. A failed request counts as loaded and empty. */
export function useCategoriesState() {
  const [state, setState] = useState(() => (cache?.list ? { list: cache.list, loaded: true } : { list: [], loaded: false }))
  useEffect(() => {
    if (cache?.list) return
    let active = true
    load()
      .then((list) => active && setState({ list, loaded: true }))
      .catch(() => active && setState({ list: [], loaded: true }))
    return () => {
      active = false
    }
  }, [])
  return state
}

/** The store's categories (empty while loading or if the request fails). */
export const useCategories = () => useCategoriesState().list
