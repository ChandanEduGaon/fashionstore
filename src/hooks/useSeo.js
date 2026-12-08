import { useEffect } from 'react'
import { DEFAULT_DESCRIPTION, DEFAULT_IMAGE, absoluteUrl, clip, fullTitle } from '../lib/seo'

function setMeta(attr, key, content) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (content == null) return el?.remove()
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function setCanonical(href) {
  let el = document.head.querySelector('link[rel="canonical"]')
  if (!href) return el?.remove()
  if (!el) {
    el = document.createElement('link')
    el.rel = 'canonical'
    document.head.appendChild(el)
  }
  el.href = href
}

function setJsonLd(data) {
  let el = document.getElementById('seo-jsonld')
  if (!data) return el?.remove()
  if (!el) {
    el = document.createElement('script')
    el.type = 'application/ld+json'
    el.id = 'seo-jsonld'
    document.head.appendChild(el)
  }
  el.textContent = JSON.stringify(data)
}

/**
 * Per-route <head>: title, description, canonical, Open Graph / Twitter, robots and JSON-LD.
 * Prerendered pages (scripts/prerender.mjs) ship the same tags in their HTML; this keeps them right
 * as the visitor moves around the app.
 *
 * path: the page's canonical path. Leave it out for pages that shouldn't declare one.
 * noindex: keep private or thin pages (account, checkout, search results) out of search engines.
 */
export function useSeo({ title, description, path, image, type = 'website', noindex = false, jsonLd = null } = {}) {
  const ld = jsonLd ? JSON.stringify(jsonLd) : null
  useEffect(() => {
    const t = fullTitle(title)
    const d = clip(description || DEFAULT_DESCRIPTION)
    const url = path ? absoluteUrl(path) : null
    const img = image || DEFAULT_IMAGE
    document.title = t
    setMeta('name', 'description', d)
    setMeta('name', 'robots', noindex ? 'noindex, follow' : 'index, follow, max-image-preview:large')
    setCanonical(noindex ? null : url)
    setMeta('property', 'og:title', t)
    setMeta('property', 'og:description', d)
    setMeta('property', 'og:type', type)
    setMeta('property', 'og:url', url)
    setMeta('property', 'og:image', img)
    setMeta('name', 'twitter:title', t)
    setMeta('name', 'twitter:description', d)
    setMeta('name', 'twitter:image', img)
    setJsonLd(ld ? JSON.parse(ld) : null)
  }, [title, description, path, image, type, noindex, ld])
}
