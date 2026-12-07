import { useEffect, useState } from 'react'
import { fetchCategories } from './api'
import { MEDIA } from './media'

/**
 * Categories come from GET /api/v1/categories → [{ name, product_count }].
 * The category name is also its URL value: /shop?category=<name>, passed to the API as ?category=<name>.
 * Each is shaped { slug, title, blurb, image, count } for the pages that list them.
 */

// Editorial photo per category, picked by words in its name.
const IMAGES = [
  [/e-?books?|books?|novel|read/i, MEDIA.ebooks],
  [/guide|pdf|workbook|handbook|course|notes|study/i, MEDIA.guides],
  [/template|kit|canva|notion|sheet|resume/i, MEDIA.templates],
  [/planner|printable|journal|tracker|worksheet|checklist/i, MEDIA.printables],
  [/bundle|pack|collection/i, MEDIA.bundles],
]
const FALLBACK = [MEDIA.ebooks, MEDIA.guides, MEDIA.templates, MEDIA.printables, MEDIA.bundles]

export const categoryPath = (name) => `/shop?category=${encodeURIComponent(name)}`

export function toCategory(name, count = null, index = 0) {
  const image = IMAGES.find(([re]) => re.test(name))?.[1] ?? FALLBACK[index % FALLBACK.length]
  const blurb = count == null ? null : `${count} ${count === 1 ? 'product' : 'products'}`
  return { slug: name, title: name, blurb, image, count }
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
