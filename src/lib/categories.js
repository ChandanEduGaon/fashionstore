import { MEDIA } from './media'

/**
 * The API has no category filter — `q` searches name and brand only.
 * Each category is therefore a set of search terms whose results are merged.
 */
export const CATEGORIES = [
  { slug: 'dresses', title: 'Dresses', blurb: 'Fluid silhouettes for every hour', terms: ['dress', 'gown'], image: MEDIA.dresses },
  { slug: 'tops', title: 'Tops', blurb: 'Shirts, blouses & easy layers', terms: ['top', 'shirt', 'blouse', 'tunic'], image: MEDIA.tops },
  { slug: 'co-ord-sets', title: 'Co-ord Sets', blurb: 'Matched, considered, complete', terms: ['co-ord', 'coord', 'co ord'], image: MEDIA.coords },
  { slug: 'ethnic-wear', title: 'Ethnic Wear', blurb: 'Heritage, re-imagined', terms: ['kurta', 'saree', 'lehenga', 'anarkali', 'salwar', 'ethnic'], image: MEDIA.ethnic },
  { slug: 'western-wear', title: 'Western Wear', blurb: 'Modern essentials, effortlessly', terms: ['jeans', 'trouser', 'skirt', 'jumpsuit', 'shorts', 'jacket'], image: MEDIA.western },
]

export const getCategory = (slug) => CATEGORIES.find((c) => c.slug === slug) || null
