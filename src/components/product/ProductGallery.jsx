import { useRef, useState } from 'react'
import ProductImage from '../ui/ProductImage'

/**
 * Mobile: swipeable full-bleed carousel with a counter. Kept short (under half the screen)
 * and shows the whole cover, so the title and price are close to the top.
 * Desktop: thumbnail column + large image.
 */
export default function ProductGallery({ images, name }) {
  const [active, setActive] = useState(0)
  const railRef = useRef(null)
  const list = images.length ? images : [[]]

  function onScroll() {
    const el = railRef.current
    if (el) setActive(Math.round(el.scrollLeft / el.clientWidth))
  }

  return (
    <div>
      {/* Mobile carousel */}
      <div className="relative -mx-5 sm:-mx-8 lg:hidden">
        <div ref={railRef} onScroll={onScroll} className="no-scrollbar flex snap-x snap-mandatory overflow-x-auto">
          {list.map((sources, i) => (
            <ProductImage key={i} sources={sources} alt={`${name}, image ${i + 1}`} loading={i < 2 ? 'eager' : 'lazy'} fetchPriority={i === 0 ? 'high' : 'low'} className="h-[45svh] max-h-[24rem] min-h-[16rem] w-full shrink-0 snap-center" imgClassName="object-contain! py-4" />
          ))}
        </div>
        {list.length > 1 && (
          <div className="absolute inset-x-0 bottom-4 flex justify-center gap-1.5" aria-hidden>
            {list.map((_, i) => (
              <span key={i} className={`h-px transition-all duration-500 ${i === active ? 'w-8 bg-espresso' : 'w-4 bg-espresso/30'}`} />
            ))}
          </div>
        )}
      </div>

      {/* Desktop */}
      <div className="hidden gap-4 lg:grid lg:grid-cols-[72px_1fr] xl:grid-cols-[88px_1fr]">
        <div className="no-scrollbar flex max-h-[calc(100vh-10rem)] flex-col gap-3 overflow-y-auto">
          {list.length > 1 &&
            list.map((sources, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`Show image ${i + 1}`}
                aria-current={i === active}
                className={`shrink-0 border transition-opacity ${i === active ? 'border-espresso' : 'border-transparent opacity-60 hover:opacity-100'}`}
              >
                <ProductImage sources={sources} alt="" className="aspect-[3/4]" />
              </button>
            ))}
        </div>
        <div className="relative">
          {list.map((sources, i) => (
            <div key={i} className={`transition-opacity duration-700 ${i === active ? 'relative opacity-100' : 'pointer-events-none absolute inset-0 opacity-0'}`} aria-hidden={i !== active}>
              <ProductImage sources={sources} alt={`${name}, image ${i + 1}`} loading={i === 0 ? 'eager' : 'lazy'} className="aspect-[3/4]" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
