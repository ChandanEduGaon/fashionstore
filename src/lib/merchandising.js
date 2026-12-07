import { isDisplayable } from './api'

const time = (p) => (p.scrapedAt ? Date.parse(p.scrapedAt) || 0 : 0)

/** Newest first, by the date each product was added to the catalogue. */
export const byNewest = (list) => [...list].sort((a, b) => time(b) - time(a))

/**
 * "Best sellers" proxy: the API has no sales data, so we rank by customer
 * engagement — number of reviews on the source site, then rating.
 */
export const byPopularity = (list) =>
  [...list]
    .filter((p) => (p.totalReviews ?? 0) > 0 || p.rating != null)
    .sort((a, b) => (b.totalReviews ?? 0) - (a.totalReviews ?? 0) || (b.rating ?? 0) - (a.rating ?? 0))

/** Products the store marks as featured; falls back to the most-reviewed when none are. */
export const byFeatured = (list) => {
  const picked = list.filter((p) => p.featured)
  return picked.length ? picked : byPopularity(list)
}

export const onSale = (list) => [...list].filter((p) => p.discount).sort((a, b) => b.discount - a.discount)

export const byPrice = (list, dir = 1) =>
  [...list].sort((a, b) => ((a.price ?? Infinity) - (b.price ?? Infinity)) * dir)

export const VIEWS = {
  new: { title: 'New Arrivals', eyebrow: 'Just in', apply: byNewest },
  featured: { title: 'Featured', eyebrow: 'Our picks', apply: byFeatured },
  best: { title: 'Featured', eyebrow: 'Our picks', apply: byFeatured }, // old links
  sale: { title: 'Sale', eyebrow: 'Limited time', apply: onSale },
}

export const SORTS = {
  featured: { label: 'Featured', apply: (l) => l },
  newest: { label: 'Newest', apply: byNewest },
  popular: {
    label: 'Most loved',
    // Sort only: unrated items go last instead of being dropped.
    apply: (l) => [...l].sort((a, b) => (b.totalReviews ?? -1) - (a.totalReviews ?? -1) || (b.rating ?? 0) - (a.rating ?? 0)),
  },
  'price-asc': { label: 'Price: Low to High', apply: (l) => byPrice(l, 1) },
  'price-desc': { label: 'Price: High to Low', apply: (l) => byPrice(l, -1).sort((a, b) => (a.price == null) - (b.price == null)) },
}

export const displayable = (list) => list.filter(isDisplayable)

/** Merge result lists, keeping the first occurrence of each id. */
export function dedupe(lists) {
  const seen = new Set()
  const out = []
  for (const list of lists) for (const p of list) if (!seen.has(p.id)) (seen.add(p.id), out.push(p))
  return out
}
