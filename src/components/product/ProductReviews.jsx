import { useEffect, useState } from 'react'
import { LoaderCircle } from 'lucide-react'
import ProductImage from '../ui/ProductImage'
import Reveal from '../ui/Reveal'
import { fetchReviews } from '../../lib/api'

const PAGE = 6

/** Reviews hold only text and images (no rating, author or date) — shown as such. */
export default function ProductReviews({ productId }) {
  const [state, setState] = useState({ items: [], total: 0, loading: true, error: null, more: false })

  useEffect(() => {
    const controller = new AbortController()
    setState({ items: [], total: 0, loading: true, error: null, more: false })
    fetchReviews(productId, { limit: PAGE }, { signal: controller.signal })
      .then((r) => setState({ items: r.items, total: r.total, loading: false, error: null, more: false }))
      .catch((error) => {
        if (error?.name !== 'AbortError') setState((s) => ({ ...s, loading: false, error }))
      })
    return () => controller.abort()
  }, [productId])

  async function loadMore() {
    setState((s) => ({ ...s, more: true }))
    try {
      const r = await fetchReviews(productId, { limit: PAGE, offset: state.items.length })
      setState((s) => ({ ...s, items: [...s.items, ...r.items], total: r.total, more: false }))
    } catch {
      setState((s) => ({ ...s, more: false }))
    }
  }

  // Reviews are supplementary: stay silent while loading, on error, or when there are none.
  if (state.loading || state.error || state.items.length === 0) return null

  return (
    <section id="reviews" className="scroll-mt-28 border-t border-champagne/40 py-20 lg:py-24" aria-labelledby="reviews-title">
      <div className="container-luxe">
        <Reveal className="mb-12 flex flex-col gap-2 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="label text-espresso/70">In their words</p>
            <h2 id="reviews-title" className="mt-4 font-serif text-4xl sm:text-5xl">Customer reviews</h2>
          </div>
          <p className="text-xs text-espresso/70 tabular-nums">
            Showing {state.items.length} of {state.total}
          </p>
        </Reveal>

        <ul className="columns-1 gap-6 sm:columns-2 lg:columns-3">
          {state.items.map((r, i) => (
            <li key={`${r.index}-${i}`} className="mb-6 break-inside-avoid border-t border-champagne/50 pt-6">
              {r.text && <p className="font-serif text-xl leading-snug">“{r.text}”</p>}
              {r.images.length > 0 && (
                <div className="mt-4 grid grid-cols-3 gap-2">
                  {r.images.slice(0, 6).map((sources, j) => (
                    <ProductImage key={j} sources={sources} alt={`Customer photo ${j + 1}`} className="aspect-square" />
                  ))}
                </div>
              )}            </li>
          ))}
        </ul>

        {state.items.length < state.total && (
          <div className="mt-10 flex justify-center">
            <button type="button" onClick={loadMore} disabled={state.more} className="btn-outline min-w-48">
              {state.more ? <LoaderCircle size={16} className="animate-spin" aria-label="Loading" /> : 'More reviews'}
            </button>
          </div>
        )}
      </div>
    </section>
  )
}
