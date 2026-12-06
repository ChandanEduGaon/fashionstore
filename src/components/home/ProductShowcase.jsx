import { useRef } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import SectionHeading from '../ui/SectionHeading'
import ProductGrid from '../product/ProductGrid'
import ProductCard from '../product/ProductCard'
import { ErrorState, ProductGridSkeleton } from '../ui/States'

/**
 * A merchandising section fed by the shared catalogue.
 * layout="grid" for New Arrivals, layout="rail" for Best Sellers.
 */
export default function ProductShowcase({ id, eyebrow, title, description, action, catalog, select, limit = 8, layout = 'grid' }) {
  const railRef = useRef(null)
  const { data, error, loading, reload } = catalog
  const products = data ? select(data.items).slice(0, limit) : []

  if (!loading && !error && products.length === 0) return null

  const scroll = (dir) => {
    const el = railRef.current
    if (el) el.scrollBy({ left: dir * el.clientWidth * 0.8, behavior: 'smooth' })
  }

  return (
    <section id={id} className="py-20 lg:py-28" aria-label={typeof title === 'string' ? title : undefined}>
      <div className="container-luxe">
        <SectionHeading eyebrow={eyebrow} title={title} description={description} action={products.length ? action : undefined} />
        {loading && <ProductGridSkeleton count={4} />}
        {error && <ErrorState title="Our collection is momentarily unavailable" message={error.message} onRetry={reload} />}
        {!loading && !error && layout === 'grid' && <ProductGrid products={products} priorityCount={4} />}
      </div>

      {!loading && !error && layout === 'rail' && (
        <div className="relative">
          <div ref={railRef} className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 sm:gap-6 sm:scroll-px-8 sm:px-8 lg:scroll-px-12 lg:px-[max(3rem,calc((100vw-1440px)/2+3rem))]">
            {products.map((p, i) => (
              <div key={p.id} className="w-[64%] shrink-0 snap-start sm:w-[38%] lg:w-[calc((100%-4.5rem)/4)]">
                <ProductCard product={p} index={i} />
              </div>
            ))}
          </div>
          {products.length > 4 && (
            <div className="container-luxe mt-10 hidden justify-end gap-2 lg:flex">
              {[
                [-1, ChevronLeft, 'Previous'],
                [1, ChevronRight, 'Next'],
              ].map(([dir, Icon, label]) => (
                <button key={label} type="button" onClick={() => scroll(dir)} aria-label={label} className="flex h-12 w-12 items-center justify-center border border-espresso/25 transition-colors hover:border-espresso hover:bg-espresso hover:text-ivory">
                  <Icon size={18} strokeWidth={1.2} />
                </button>
              ))}
            </div>
          )}
        </div>
      )}
    </section>
  )
}
