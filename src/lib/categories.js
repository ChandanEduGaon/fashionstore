import { MEDIA } from './media'

/**
 * Product types. A product belongs to a category when its `type` (api-doc.md "Digital products")
 * equals the category slug. Products without a `type` fall back to a name match on `terms`.
 */
export const CATEGORIES = [
  { slug: 'ebook', title: 'Ebooks', blurb: 'Read on your phone, tablet or laptop', terms: ['ebook', 'e-book', 'book'], image: MEDIA.ebooks },
  { slug: 'guide', title: 'PDF Guides', blurb: 'Practical, step-by-step guides', terms: ['guide', 'pdf', 'handbook', 'workbook'], image: MEDIA.guides },
  { slug: 'template', title: 'Templates', blurb: 'Ready-made files you can edit and use', terms: ['template', 'kit', 'toolkit'], image: MEDIA.templates },
  { slug: 'printable', title: 'Planners & Printables', blurb: 'Print at home, use every day', terms: ['planner', 'printable', 'journal', 'tracker', 'checklist'], image: MEDIA.printables },
  { slug: 'bundle', title: 'Bundles', blurb: 'More files together, for less', terms: ['bundle', 'pack', 'collection'], image: MEDIA.bundles },
]

export const getCategory = (slug) => CATEGORIES.find((c) => c.slug === slug) || null

/** Does a product belong to this category? Its `type` decides; without one, its name does. */
export function inCategory(product, category) {
  if (product.type) return product.type === category.slug
  const name = (product.name || '').toLowerCase()
  return category.terms.some((t) => name.includes(t))
}

/** Category of a product, if any (for breadcrumbs and labels). */
export const categoryOf = (product) => CATEGORIES.find((c) => inCategory(product, c)) || null
