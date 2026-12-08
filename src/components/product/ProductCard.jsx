import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check, Heart, Plus } from 'lucide-react'
import ProductImage from '../ui/ProductImage'
import Price from '../ui/Price'
import { useStore } from '../../context/StoreContext'
import { deliverySummary, prefetchProduct } from '../../lib/api'
import KeepWords from '../ui/KeepWords'

const productPath = (id) => `/product/${encodeURIComponent(id)}`

export default function ProductCard({ product, index = 0, priority = false }) {
  const { toggleWishlist, isWishlisted, addToCart, isInCart, setCartOpen } = useStore()
  const wished = isWishlisted(product.id)
  const inBag = isInCart(product.id)
  const soldOut = product.inStock === false
  const canBuy = product.price != null && !soldOut
  const meta = deliverySummary(product)

  const label = [product.brand, product.name].filter(Boolean).join(', ')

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
              Unavailable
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

        {/* Add to bag: always visible on touch, revealed on hover for pointer devices */}
        {canBuy && (
          <div className="absolute inset-x-2 bottom-2 sm:inset-x-3 sm:bottom-3">
            <button
              type="button"
              onClick={() => (inBag ? setCartOpen(true) : addToCart(product))}
              className={`label flex min-h-11 w-full items-center justify-center gap-2 bg-ivory/95 text-[0.625rem] text-espresso backdrop-blur-sm transition-all duration-500 hover:bg-espresso hover:text-ivory ${
                inBag ? '' : 'lg:translate-y-2 lg:opacity-0 lg:group-focus-within:translate-y-0 lg:group-focus-within:opacity-100 lg:group-hover:translate-y-0 lg:group-hover:opacity-100'
              }`}
              aria-label={inBag ? `${product.name} is in your bag. View bag` : `Add ${product.name} to bag`}
            >
              {inBag ? <Check size={13} strokeWidth={1.5} aria-hidden /> : <Plus size={13} strokeWidth={1.5} aria-hidden />}
              {inBag ? 'In your bag' : 'Add to bag'}
            </button>
          </div>
        )}
      </div>

      <Link to={productPath(product.id)} className="mt-4 flex flex-col gap-1.5">
        {product.brand && <span className="label text-[0.625rem] text-espresso/70">{product.brand}</span>}
        <h3 className="line-clamp-2 text-sm leading-snug font-normal text-espresso"><KeepWords text={product.name} /></h3>
        <div className="mt-1">
          <Price price={product.price} originalPrice={product.originalPrice} currency={product.currency} />
        </div>
        {meta && <span className="text-xs text-espresso/70">{meta}</span>}
      </Link>
    </motion.article>
  )
}
