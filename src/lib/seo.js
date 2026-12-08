/**
 * Titles, URLs and schema.org JSON-LD for search engines and AI assistants.
 * Plain ESM: used by the useSeo hook in the browser and by scripts/prerender.mjs at build time.
 * Structured data only states facts the store actually has (no invented ratings or reviews).
 */
import { BUSINESS } from './pages.js'
import { ALL_KEYWORDS, HOME_SEO, SITE_NAME, SITE_URL } from './seoContent.js'

export { SITE_URL, SITE_NAME }

export const DEFAULT_TITLE = HOME_SEO.title
export const DEFAULT_DESCRIPTION = HOME_SEO.description
export const DEFAULT_IMAGE = `${SITE_URL}/og-image.png`
export const LOGO_URL = `${SITE_URL}/y-logo.png`

export const absoluteUrl = (path = '/') => (/^https?:\/\//.test(path) ? path : SITE_URL + (path.startsWith('/') ? path : `/${path}`))

/** "Page | Ivana’s Store", dropping the suffix when it would push the title past ~70 characters. */
export function fullTitle(title) {
  if (!title) return DEFAULT_TITLE
  const withBrand = `${title} | ${SITE_NAME}`
  return withBrand.length <= 70 ? withBrand : title
}

/** Trim text to a meta-description length on a word boundary. */
export function clip(text, max = 158) {
  const t = String(text ?? '').replace(/\s+/g, ' ').trim()
  if (t.length <= max) return t
  return t.slice(0, max - 1).replace(/\s+\S*$/, '') + '…'
}

const ORG_ID = `${SITE_URL}/#organization`
const SITE_ID = `${SITE_URL}/#website`

export function organizationLd() {
  return {
    '@type': 'Organization',
    '@id': ORG_ID,
    name: SITE_NAME,
    legalName: BUSINESS.legalName,
    url: SITE_URL,
    logo: { '@type': 'ImageObject', url: LOGO_URL, width: 1000, height: 1000 },
    image: DEFAULT_IMAGE,
    email: BUSINESS.email,
    description: DEFAULT_DESCRIPTION,
    knowsAbout: ALL_KEYWORDS,
    areaServed: 'IN',
    address: {
      '@type': 'PostalAddress',
      streetAddress: 'Sadar Bazar, Roshan Pura',
      addressLocality: 'Gurugram',
      addressRegion: 'Haryana',
      postalCode: '122001',
      addressCountry: 'IN',
    },
  }
}

export function websiteLd() {
  return {
    '@type': 'WebSite',
    '@id': SITE_ID,
    url: SITE_URL,
    name: SITE_NAME,
    description: DEFAULT_DESCRIPTION,
    keywords: ALL_KEYWORDS.join(', '),
    inLanguage: 'en-IN',
    publisher: { '@id': ORG_ID },
    potentialAction: {
      '@type': 'SearchAction',
      target: { '@type': 'EntryPoint', urlTemplate: `${SITE_URL}/shop?q={search_term_string}` },
      'query-input': 'required name=search_term_string',
    },
  }
}

export function faqLd(faqs) {
  if (!faqs?.length) return null
  return {
    '@type': 'FAQPage',
    mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  }
}

/** items: [[name, path], ...] */
export function breadcrumbLd(items) {
  return {
    '@type': 'BreadcrumbList',
    itemListElement: items.map(([name, path], i) => ({ '@type': 'ListItem', position: i + 1, name, item: absoluteUrl(path) })),
  }
}

/** Wrap one or more nodes in a single @graph document. */
export function graph(...nodes) {
  const list = nodes.flat().filter(Boolean)
  return list.length ? { '@context': 'https://schema.org', '@graph': list } : null
}

export function homeLd() {
  return graph(organizationLd(), websiteLd(), faqLd(HOME_SEO.faqs))
}

/** A listing page (shop, categories) with its breadcrumb. */
export function collectionLd(name, path, description) {
  return graph(
    { '@type': 'CollectionPage', name, url: absoluteUrl(path), description, keywords: ALL_KEYWORDS.join(', '), isPartOf: { '@id': SITE_ID } },
    breadcrumbLd([['Home', '/'], [name, path]]),
  )
}

/** Product + breadcrumb from the normalised product (src/lib/api.js). Offer only when a price exists. */
export function productLd(p, path) {
  const url = absoluteUrl(path)
  const image = p.images?.map((sources) => sources[0]).filter(Boolean).slice(0, 4)
  const product = {
    '@type': 'Product',
    name: p.name,
    url,
    description: clip(p.shortDescription || p.description || p.name, 500),
    image: image?.length ? image : undefined,
    sku: p.id,
    category: p.category || undefined,
    brand: p.author ? { '@type': 'Brand', name: p.author } : { '@id': ORG_ID },
  }
  if (p.price != null) {
    product.offers = {
      '@type': 'Offer',
      url,
      price: p.price,
      priceCurrency: p.currency || 'INR',
      availability: p.inStock ? 'https://schema.org/InStock' : 'https://schema.org/OutOfStock',
      seller: { '@id': ORG_ID },
    }
  }
  return graph(product, breadcrumbLd([['Home', '/'], ['Shop', '/shop'], [p.name, path]]))
}
