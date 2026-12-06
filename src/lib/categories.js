import { MEDIA } from './media'

/**
 * The API has no category filter: `q` searches name and brand only.
 * Each category is therefore a set of search terms whose results are merged.
 */
export const CATEGORIES = [
  { slug: 'dresses', title: 'Dresses', blurb: 'For work, weekends and evenings out', terms: ['dress', 'gown'], image: MEDIA.dresses },
  { slug: 'tops', title: 'Tops', blurb: 'Shirts, blouses & easy layers', terms: ['top', 'shirt', 'blouse', 'tunic'], image: MEDIA.tops },
  { slug: 'co-ord-sets', title: 'Co-ord Sets', blurb: 'Matching sets, ready to wear', terms: ['co-ord', 'coord', 'co ord'], image: MEDIA.coords },
  { slug: 'ethnic-wear', title: 'Ethnic Wear', blurb: 'Kurtas, sarees and lehengas', terms: ['kurta', 'saree', 'lehenga', 'anarkali', 'salwar', 'ethnic'], image: MEDIA.ethnic },
  { slug: 'western-wear', title: 'Western Wear', blurb: 'Jeans, skirts, jackets and more', terms: ['jeans', 'trouser', 'skirt', 'jumpsuit', 'shorts', 'jacket'], image: MEDIA.western },
]

export const getCategory = (slug) => CATEGORIES.find((c) => c.slug === slug) || null
