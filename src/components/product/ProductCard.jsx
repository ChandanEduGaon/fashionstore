import { useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Heart, LoaderCircle, Plus, X } from 'lucide-react'
import ProductImage from '../ui/ProductImage'
import Price from '../ui/Price'
import { useStore } from '../../context/StoreContext'
import { fetchProduct, prefetchProduct, stockNote } from '../../lib/api'

const productPath = (id) => `/product/${encodeURIComponent(id)}`

export default function ProductCard({ product, index = 0, priority = false }) {
  const { toggleWishlist, isWishlisted, addToCart } = useStore()
  const [status, setStatus] = useState('idle') // idle | loading | sizes | error
  const [detail, setDetail] = useState(null)
  const [message, setMessage] = useState('')
  const controllerRef = useRef(null)
  const wished = isWishlisted(product.id)
  const soldOut = product.inStock === false
  const note = stockNote(product.stock)
  const canBuy = product.price != null && !soldOut

  // Quick Add: sizes exist only on the detail record, so fetch it on demand.
  async function quickAdd() {
    if (!canBuy || status === 'loading') return
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    setStatus('loading')
    try {
      const full = await fetchProduct(product.id, { signal: controller.signal })
      if (!full.inStock) {
        setMessage('Currently out of stock')
        setStatus('error')
        return
      }
      if (full.price == null) {
        setMessage('Price unavailable')
        setStatus('error')
        return
      }
      const open = full.sizes.filter((s) => s.available)
      if (full.sizes.length && !open.length) {
        setMessage('Currently out of stock')
        setStatus('error')
        return
      }
      if (full.sizes.length > 1) {
        setDetail(full)
        setStatus('sizes')
        return
      }
      addToCart(full, { size: open[0]?.label || null })
      setStatus('idle')
    } catch (err) {
      if (err?.name === 'AbortError') return
      setMessage(err?.isNotFound ? 'No longer available' : 'Couldn’t add — try again')
      setStatus('error')
    }
  }

  function chooseSize(size) {
    addToCart(detail, { size })
    setStatus('idle')
  }

  const label = [product.brand, product.name].filter(Boolean).join(' — ')

  return (
    <motion.article
      initial={{ opacity: 0, y: 24 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -8% 0px' }}
      transition={{ duration: 0.8, delay: (index % 4) * 0.07, ease: [0.22, 1, 0.36, 1] }}
      className="group relative flex flex-col"
    >
      <div className="relative">
        <Link
          to={productPath(product.id)}
          aria-label={label}
          className="block"
          onPointerEnter={() => prefetchProduct(product.id)}
          onFocus={() => prefetchProduct(product.id)}
          onTouchStart={() => prefetchProduct(product.id)}
        >
          <ProductImage
            sources={product.images[0] || []}
            alt={product.name || 'Product image'}
            loading={priority ? 'eager' : 'lazy'}
            sizes="(min-width: 1024px) 25vw, 50vw"
            className={`aspect-[3/4] ${soldOut ? 'opacity-60 grayscale-[35%]' : ''}`}
            imgClassName="transition-transform duration-[1.4s] ease-luxe group-hover:scale-[1.04]"
          />
          {soldOut && (
            <span className="label pointer-events-none absolute inset-x-0 bottom-0 bg-espresso/85 py-2.5 text-center text-[0.625rem] text-ivory">
              Out of stock
            </span>
          )}
        </Link>

        {product.discount != null && (
          <span className="label pointer-events-none absolute top-3 left-3 bg-champagne px-2.5 py-1.5 text-[0.625rem] text-espresso">
            −{product.discount}%
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleWishlist(product)}
          aria-pressed={wished}
          aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
          className="absolute top-2 right-2 flex h-10 w-10 items-center justify-center text-espresso transition-transform duration-300 hover:scale-110"
        >
          <motion.span key={String(wished)} initial={{ scale: 0.7 }} animate={{ scale: 1 }} transition={{ type: 'spring', stiffness: 400, damping: 15 }}>
            <Heart size={18} strokeWidth={1.4} className={wished ? 'fill-espresso' : 'fill-ivory/60'} />
          </motion.span>
        </button>

        {/* Quick add — always visible on touch, revealed on hover for pointer devices */}
        {canBuy && (
          <div className="absolute inset-x-2 bottom-2 sm:inset-x-3 sm:bottom-3">
            <AnimatePresence mode="wait" initial={false}>
              {status === 'sizes' && detail ? (
                <motion.div
                  key="sizes"
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 8 }}
                  className="bg-ivory/95 p-3 backdrop-blur-sm"
                >
                  <div className="mb-2 flex items-center justify-between">
                    <span className="label text-[0.625rem]">Select size</span>
                    <button type="button" onClick={() => setStatus('idle')} aria-label="Close size selection" className="-m-2 p-2">
                      <X size={14} strokeWidth={1.5} />
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {detail.sizes.map((s) => (
                      <button
                        key={s.label}
                        type="button"
                        onClick={() => chooseSize(s.label)}
                        disabled={!s.available}
                        aria-label={s.available ? `Add size ${s.label}` : `Size ${s.label} unavailable`}
                        className="min-h-9 min-w-9 border border-espresso/25 px-2 text-xs transition-colors hover:border-espresso hover:bg-espresso hover:text-ivory disabled:pointer-events-none disabled:text-espresso/35 disabled:line-through"
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </motion.div>
              ) : (
                <motion.button
                  key="add"
                  type="button"
                  onClick={status === 'error' ? () => setStatus('idle') : quickAdd}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className={`label flex min-h-11 w-full items-center justify-center gap-2 bg-ivory/95 text-[0.625rem] text-espresso backdrop-blur-sm transition-all duration-500 hover:bg-espresso hover:text-ivory ${
                    status === 'idle'
                      ? 'lg:translate-y-2 lg:opacity-0 lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100 lg:group-hover:translate-y-0 lg:group-hover:opacity-100'
                      : ''
                  }`}
                  aria-live="polite"
                >
                  {status === 'loading' ? (
                    <LoaderCircle size={14} className="animate-spin" aria-label="Adding" />
                  ) : status === 'error' ? (
                    message
                  ) : (
                    <>
                      <Plus size={13} strokeWidth={1.5} aria-hidden /> Quick add
                    </>
                  )}
                </motion.button>
              )}
            </AnimatePresence>
          </div>
        )}
      </div>

      <Link to={productPath(product.id)} className="mt-4 flex flex-col gap-1.5">
        {product.brand && <span className="label text-[0.625rem] text-espresso/70">{product.brand}</span>}
        <h3 className="line-clamp-2 text-sm leading-snug font-normal text-espresso">{product.name}</h3>
        <div className="mt-1">
          <Price price={product.price} originalPrice={product.originalPrice} currency={product.currency} />
        </div>
        {note && !soldOut && (
          <span className="flex items-center gap-1.5 text-xs text-espresso/80">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-champagne" aria-hidden />
            {note}
          </span>
        )}
      </Link>
    </motion.article>
  )
}
