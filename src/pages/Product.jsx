import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Heart, Minus, Plus, RotateCcw, Ruler, Star, Truck } from 'lucide-react'
import ProductGallery from '../components/product/ProductGallery'
import ProductReviews from '../components/product/ProductReviews'
import ProductShowcase from '../components/home/ProductShowcase'
import Accordion from '../components/ui/Accordion'
import Price from '../components/ui/Price'
import { EmptyState, ErrorState } from '../components/ui/States'
import { useAsync } from '../hooks/useAsync'
import { useCatalog } from '../hooks/useCatalog'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { useStore } from '../context/StoreContext'
import { fetchProduct, stockNote } from '../lib/api'
import { byNewest } from '../lib/merchandising'
import { formatPrice, FREE_SHIPPING_THRESHOLD } from '../lib/format'

function ProductSkeleton() {
  return (
    <div className="container-luxe grid animate-pulse gap-10 pt-6 pb-20 lg:grid-cols-12 lg:gap-16 lg:pt-10" role="status" aria-label="Loading product">
      <div className="-mx-5 aspect-[3/4] bg-espresso/[0.06] sm:-mx-8 lg:col-span-7 lg:mx-0" />
      <div className="space-y-4 lg:col-span-5">
        <div className="h-3 w-24 bg-espresso/[0.06]" />
        <div className="h-10 w-4/5 bg-espresso/[0.06]" />
        <div className="h-6 w-32 bg-espresso/[0.06]" />
        <div className="mt-10 h-12 w-full bg-espresso/[0.06]" />
      </div>
    </div>
  )
}

export default function Product() {
  const { id } = useParams()
  const { data: product, error, loading, reload } = useAsync((signal) => fetchProduct(id, { signal }), [id])
  const catalog = useCatalog()
  const { addToCart, toggleWishlist, isWishlisted } = useStore()
  const [size, setSize] = useState(null)
  const [quantity, setQuantity] = useState(1)
  const [sizeError, setSizeError] = useState(false)

  useDocumentTitle(product?.name || (error ? 'Product unavailable' : null))

  useEffect(() => {
    setQuantity(1)
    setSizeError(false)
    const only = product?.sizes.length === 1 && product.sizes[0].available ? product.sizes[0].label : null
    setSize(only)
  }, [product])

  if (loading && !product) return <ProductSkeleton />

  if (error) {
    return (
      <div className="container-luxe py-20">
        {error.isNotFound ? (
          <EmptyState
            title="This piece is no longer available"
            message="It may have sold out or been taken down. Have a look at what’s new instead."
            action={{ label: 'Shop new arrivals', to: '/shop?view=new' }}
          />
        ) : (
          <ErrorState title="We couldn’t load this piece" message={error.message} onRetry={reload} />
        )}
      </div>
    )
  }

  const p = product
  const wished = isWishlisted(p.id)
  const needsSize = p.sizes.length > 1
  const soldOut = !p.inStock || (p.sizes.length > 0 && p.sizes.every((s) => !s.available))
  const canBuy = p.price != null && !soldOut

  // Size guide from the real per-size measurements, when the source provides them.
  const measured = p.sizes.filter((s) => s.measurements.length)
  const guideColumns = [...new Set(measured.flatMap((s) => s.measurements.map((m) => m.name)))]

  function handleAdd() {
    if (needsSize && !size) return setSizeError(true)
    addToCart(p, { size, quantity })
  }

  const details = [
    ['Colour', p.color],
    ['Material', p.material],
    ...p.specifications.map(([k, v]) => [k, String(v)]),
    ['Sold by', p.seller],
  ].filter(([, v]) => v)

  return (
    <>
      <div className="container-luxe pt-4 pb-20 lg:pt-8 lg:pb-28">
        <nav aria-label="Breadcrumb" className="mb-6 hidden lg:block">
          <ol className="flex items-center gap-2 text-xs text-espresso/70">
            <li>
              <Link to="/" className="hover:text-espresso">Home</Link>
            </li>
            <li aria-hidden>/</li>
            <li>
              <Link to="/shop" className="hover:text-espresso">Clothing</Link>
            </li>
            <li aria-hidden>/</li>
            <li className="line-clamp-1 text-espresso" aria-current="page">{p.name || 'Product'}</li>
          </ol>
        </nav>

        <div className="grid gap-8 lg:grid-cols-12 lg:gap-16">
          <div className="lg:sticky lg:top-8 lg:col-span-7 lg:self-start">
            <ProductGallery images={p.images} name={p.name || 'Product'} />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5"
          >
            <div>
              {p.brand && <p className="label text-espresso/70">{p.brand}</p>}
              <h1 className="mt-3 font-serif text-[2.125rem] leading-[1.08] sm:text-[2.75rem]">{p.name || 'Untitled piece'}</h1>

              {p.rating != null && (
                <p className="mt-4 flex items-center gap-2 text-xs text-espresso/75">
                  <Star size={13} strokeWidth={1.3} className="fill-champagne text-champagne" aria-hidden />
                  <span className="font-medium text-espresso tabular-nums">
                    {p.rating.toFixed(1)} <span className="sr-only">out of</span>
                    <span className="text-espresso/70"> / {p.ratingScale}</span>
                  </span>
                  {p.totalRatings != null && <span className="tabular-nums">· {p.totalRatings.toLocaleString('en-IN')} ratings</span>}
                  {p.totalReviews != null && (
                    <a href="#reviews" className="underline decoration-champagne underline-offset-4 tabular-nums">
                      {p.totalReviews.toLocaleString('en-IN')} reviews
                    </a>
                  )}
                </p>
              )}

              <div className="mt-6">
                <Price price={p.price} originalPrice={p.originalPrice} discount={p.discount} currency={p.currency} size="lg" />
                {stockNote(soldOut ? { status: 'out_of_stock' } : p.stock) && (
                  <p className="mt-3 flex items-center gap-2 text-sm text-espresso/85" role="status">
                    <span className={`inline-block h-1.5 w-1.5 rounded-full ${soldOut ? 'bg-espresso/50' : 'bg-champagne'}`} aria-hidden />
                    {stockNote(soldOut ? { status: 'out_of_stock' } : p.stock)}
                  </p>
                )}
              </div>

              <div className="mt-8 space-y-7 border-t border-champagne/50 pt-7">
                {p.color && (
                  <p className="text-sm">
                    <span className="label mr-3 text-[0.625rem] text-espresso/70">Colour</span>
                    {p.color}
                  </p>
                )}

                {p.sizes.length > 0 && (
                  <fieldset>
                    <legend className="label mb-3 flex w-full items-center justify-between text-[0.625rem] text-espresso/70">
                      <span>
                        Size {size && <span className="ml-2 text-espresso">{size}</span>}
                      </span>
                    </legend>
                    <div className="flex flex-wrap gap-2">
                      {p.sizes.map((s) => (
                        <button
                          key={s.label}
                          type="button"
                          aria-pressed={size === s.label}
                          disabled={!s.available}
                          aria-label={s.available ? `Size ${s.label}` : `Size ${s.label}, unavailable`}
                          onClick={() => {
                            setSize(s.label)
                            setSizeError(false)
                          }}
                          className={`min-h-11 min-w-12 border px-4 text-sm transition-colors duration-300 disabled:cursor-not-allowed disabled:border-espresso/10 disabled:text-espresso/35 disabled:line-through ${
                            size === s.label ? 'border-espresso bg-espresso text-ivory' : 'border-espresso/25 hover:border-espresso'
                          }`}
                        >
                          {s.label}
                        </button>
                      ))}
                    </div>
                    {sizeError && (
                      <p className="mt-3 text-xs text-espresso" role="alert">
                        Please select a size.
                      </p>
                    )}
                  </fieldset>
                )}

                <div className="flex gap-3">
                  <div className="flex items-center border border-espresso/25" role="group" aria-label="Quantity">
                    <button type="button" onClick={() => setQuantity((q) => Math.max(1, q - 1))} disabled={quantity <= 1} aria-label="Decrease quantity" className="flex h-12 w-11 items-center justify-center disabled:opacity-30">
                      <Minus size={14} strokeWidth={1.3} />
                    </button>
                    <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">
                      {quantity}
                    </span>
                    <button type="button" onClick={() => setQuantity((q) => Math.min(10, q + 1))} disabled={quantity >= 10} aria-label="Increase quantity" className="flex h-12 w-11 items-center justify-center disabled:opacity-30">
                      <Plus size={14} strokeWidth={1.3} />
                    </button>
                  </div>
                  <button type="button" onClick={handleAdd} disabled={!canBuy} className="btn-primary flex-1 px-4 whitespace-nowrap">
                    {p.price == null ? 'Price unavailable' : soldOut ? 'Out of stock' : 'Add to bag'}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWishlist(p)}
                    aria-pressed={wished}
                    aria-label={wished ? 'Remove from wishlist' : 'Add to wishlist'}
                    className="flex h-12 w-12 shrink-0 items-center justify-center border border-espresso/25 transition-colors hover:border-espresso"
                  >
                    <Heart size={18} strokeWidth={1.3} className={wished ? 'fill-espresso' : ''} />
                  </button>
                </div>
              </div>

              <ul className={`mt-8 grid ${guideColumns.length ? "grid-cols-3" : "grid-cols-2"} gap-3 border-y border-champagne/50 py-5 text-center text-[0.6875rem] leading-snug text-espresso/75`}>
                <li className="flex flex-col items-center gap-2">
                  <Truck size={18} strokeWidth={1.2} className="text-espresso" aria-hidden />
                  Free shipping over {formatPrice(FREE_SHIPPING_THRESHOLD)}
                </li>
                <li className="flex flex-col items-center gap-2">
                  <RotateCcw size={18} strokeWidth={1.2} className="text-espresso" aria-hidden />
                  Easy returns
                </li>
                {guideColumns.length > 0 && (
                  <li className="flex flex-col items-center gap-2">
                    <Ruler size={18} strokeWidth={1.2} className="text-espresso" aria-hidden />
                    Size guide below
                  </li>
                )}
              </ul>

              <div className="mt-2">
                {p.description && (
                  <Accordion title="Description" defaultOpen>
                    <p className="whitespace-pre-line">{p.description}</p>
                  </Accordion>
                )}
                {details.length > 0 && (
                  <Accordion title="Product details" defaultOpen={!p.description}>
                    <dl className="divide-y divide-champagne/30">
                      {details.map(([k, v]) => (
                        <div key={k} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 py-2.5">
                          <dt className="text-espresso/70">{k}</dt>
                          <dd className="text-espresso">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </Accordion>
                )}
                {guideColumns.length > 0 && (
                  <Accordion title="Size guide">
                    <div className="-mx-1 overflow-x-auto px-1">
                      <table className="w-full min-w-max text-left text-xs tabular-nums">
                        <thead>
                          <tr className="border-b border-champagne/50">
                            <th scope="col" className="label py-2 pr-4 text-[0.625rem]">Size</th>
                            {guideColumns.map((c) => (
                              <th key={c} scope="col" className="py-2 pr-4 font-medium whitespace-nowrap">{c}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-champagne/30">
                          {measured.map((s) => (
                            <tr key={s.label} className={size === s.label ? 'bg-espresso/[0.04]' : ''}>
                              <th scope="row" className="py-2 pr-4 font-medium">{s.label}</th>
                              {guideColumns.map((c) => (
                                <td key={c} className="py-2 pr-4 text-espresso/80">{s.measurements.find((m) => m.name === c)?.value ?? '-'}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                    <p className="mt-3 text-xs text-espresso/70">Garment measurements as listed by the maker.</p>
                  </Accordion>
                )}
                <Accordion title="Shipping & returns">
                  <p>
                    Free shipping on orders above {formatPrice(FREE_SHIPPING_THRESHOLD)}. Dispatched in 2–4 business days, delivered in 7–10 business days across India.{' '}
                    <Link to="/pages/shipping-policy" className="underline decoration-champagne underline-offset-4">
                      Shipping policy
                    </Link>
                  </p>
                  <p className="mt-3">
                    Unworn items with tags and original packaging can be returned within 7 days of delivery.{' '}
                    <Link to="/pages/refund-policy" className="underline decoration-champagne underline-offset-4">
                      Refund & cancellation policy
                    </Link>
                  </p>
                </Accordion>
              </div>
            </div>
          </motion.div>
        </div>
      </div>

      <ProductReviews productId={p.id} />

      <ProductShowcase
        eyebrow="Complete the look"
        title="You may also like"
        catalog={catalog}
        select={(items) => byNewest(items.filter((i) => i.id !== p.id))}
        limit={8}
        layout="rail"
        action={{ label: 'View all', to: '/shop' }}
      />
    </>
  )
}
