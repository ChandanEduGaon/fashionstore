import { useEffect } from 'react'
import { Link, useParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check, Download, FileText, Heart, Lock, Mail, Star } from 'lucide-react'
import ProductGallery from '../components/product/ProductGallery'
import ProductReviews from '../components/product/ProductReviews'
import ProductShowcase from '../components/home/ProductShowcase'
import Accordion from '../components/ui/Accordion'
import Price from '../components/ui/Price'
import { EmptyState, ErrorState } from '../components/ui/States'
import { useAsync } from '../hooks/useAsync'
import { useCatalog } from '../hooks/useCatalog'
import { useSeo } from '../hooks/useSeo'
import { useStore } from '../context/StoreContext'
import { deliverySummary, fetchProduct } from '../lib/api'
import { byNewest } from '../lib/merchandising'
import { categoryPath } from '../lib/categories'
import { productLd } from '../lib/seo'
import KeepWords from '../components/ui/KeepWords'

function ProductSkeleton() {
  return (
    <div className="container-luxe grid animate-pulse gap-10 pt-6 pb-20 lg:grid-cols-12 lg:gap-16 lg:pt-10" role="status" aria-label="Loading product">
      <div className="-mx-5 h-[45svh] max-h-[24rem] min-h-[16rem] bg-espresso/[0.06] sm:-mx-8 lg:col-span-7 lg:mx-0 lg:h-auto lg:max-h-none lg:aspect-[3/4]" />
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
  const { addToCart, toggleWishlist, isWishlisted, isInCart, setCartOpen } = useStore()

  const path = `/product/${product?.slug || id}`
  useSeo(
    product
      ? {
          title: product.name,
          description: product.shortDescription || product.description || `${product.name}: digital download from Ivana’s Store. Secure payment and instant download.`,
          path,
          image: product.images[0]?.[0],
          type: 'product',
          jsonLd: productLd(product, path),
        }
      : { title: error ? 'Product unavailable' : null, noindex: Boolean(error) },
  )

  // Room under the footer for the fixed mobile buy bar (see .has-buy-bar in index.css).
  useEffect(() => {
    document.body.classList.add('has-buy-bar')
    return () => document.body.classList.remove('has-buy-bar')
  }, [])

  if (loading && !product) return <ProductSkeleton />

  if (error) {
    return (
      <div className="container-luxe py-20">
        {error.isNotFound ? (
          <EmptyState
            title="This product is no longer available"
            message="It may have been taken down. Have a look at what’s new instead."
            action={{ label: 'Browse new releases', to: '/shop?view=new' }}
          />
        ) : (
          <ErrorState title="We couldn’t load this product" message={error.message} onRetry={reload} />
        )}
      </div>
    )
  }

  const p = product
  const wished = isWishlisted(p.id)
  const soldOut = !p.inStock
  const canBuy = p.price != null && !soldOut
  const inBag = isInCart(p.id)
  const files = deliverySummary(p)
  const access = p.accessDays ? `Download for ${p.accessDays} days after purchase` : 'Download any time, no expiry'
  const limit = p.downloadLimit ? `Up to ${p.downloadLimit} downloads per file` : null

  const buyButtons = (
    <>
      <button
        type="button"
        onClick={() => (inBag ? setCartOpen(true) : addToCart(p))}
        disabled={!canBuy}
        className="btn-primary flex-1 gap-2 px-4 whitespace-nowrap"
      >
        {p.price == null ? 'Price unavailable' : soldOut ? 'Unavailable' : inBag ? (
          <>
            <Check size={15} aria-hidden /> In your bag
          </>
        ) : (
          'Add to bag'
        )}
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
    </>
  )

  const details = [
    ['Author', p.author],
    ['Category', p.category],
    ['Format', p.formats.join(', ')],
    ['Files', p.fileCount],
    ['Total size', p.fileSize],
    ['Pages', p.pages],
    ['Language', p.language],
    ['Access', access],
    ['Download limit', limit],
    ['Tags', p.tags.join(', ')],
    ...p.specifications.map(([k, v]) => [k, String(v)]),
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
              <Link to={p.category ? categoryPath(p.category) : '/shop'} className="hover:text-espresso">{p.category || 'All Products'}</Link>
            </li>
            <li aria-hidden>/</li>
            <li className="line-clamp-1 text-espresso" aria-current="page"><KeepWords text={p.name || 'Product'} /></li>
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
              <h1 className="mt-3 font-serif text-[2.125rem] leading-[1.08] sm:text-[2.75rem]"><KeepWords text={p.name || 'Untitled'} /></h1>

              {p.rating != null && (
                <p className="mt-4 flex items-center gap-2 text-xs text-espresso/75">
                  <Star size={13} strokeWidth={1.3} className="fill-ember text-ember" aria-hidden />
                  <span className="font-medium text-espresso tabular-nums">
                    {p.rating.toFixed(1)} <span className="sr-only">out of</span>
                    <span className="text-espresso/70"> / {p.ratingScale}</span>
                  </span>
                  {p.totalRatings != null && <span className="tabular-nums">· {p.totalRatings.toLocaleString('en-IN')} ratings</span>}
                  {p.totalReviews != null && (
                    <a href="#reviews" className="underline decoration-ember underline-offset-4 tabular-nums">
                      {p.totalReviews.toLocaleString('en-IN')} reviews
                    </a>
                  )}
                </p>
              )}

              <div className="mt-6">
                <div className="hidden lg:block">
                  <Price price={p.price} originalPrice={p.originalPrice} discount={p.discount} currency={p.currency} size="lg" />
                </div>
                {soldOut && (
                  <p className="mt-3 flex items-center gap-2 text-sm text-espresso/85" role="status">
                    <span className="inline-block h-1.5 w-1.5 rounded-full bg-espresso/50" aria-hidden />
                    Currently unavailable
                  </p>
                )}
                {files && (
                  <p className="mt-4 hidden items-center gap-2 text-sm text-espresso/80 lg:flex">
                    <FileText size={15} strokeWidth={1.3} aria-hidden />
                    {files}
                  </p>
                )}
                {p.shortDescription && <p className="mt-5 text-[0.9375rem] leading-relaxed text-espresso/80">{p.shortDescription}</p>}
              </div>

              <div className={`mt-8 space-y-7 border-t border-ember/50 pt-7 ${p.previewUrl ? '' : 'hidden lg:block'}`}>
                <div className="hidden gap-3 lg:flex">{buyButtons}</div>
                {p.previewUrl && (
                  <a href={p.previewUrl} target="_blank" rel="noopener noreferrer" className="btn-outline w-full gap-2">
                    <FileText size={14} aria-hidden /> Read a free sample
                  </a>
                )}
              </div>

              <ul className="mt-8 grid grid-cols-3 gap-3 border-y border-ember/50 py-5 text-center text-[0.6875rem] leading-snug text-espresso/75">
                <li className="flex flex-col items-center gap-2">
                  <Download size={18} strokeWidth={1.2} className="text-espresso" aria-hidden />
                  Instant download
                </li>
                <li className="flex flex-col items-center gap-2">
                  <Mail size={18} strokeWidth={1.2} className="text-espresso" aria-hidden />
                  Yours in My Account
                </li>
                <li className="flex flex-col items-center gap-2">
                  <Lock size={18} strokeWidth={1.2} className="text-espresso" aria-hidden />
                  Secure payment
                </li>
              </ul>

              <div className="mt-2">
                {p.description && (
                  <Accordion title="Description" defaultOpen>
                    <p className="whitespace-pre-line">{p.description}</p>
                  </Accordion>
                )}
                {details.length > 0 && (
                  <Accordion title="Product details" defaultOpen={!p.description}>
                    <dl className="divide-y divide-ember/30">
                      {details.map(([k, v]) => (
                        <div key={k} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 py-2.5">
                          <dt className="text-espresso/70">{k}</dt>
                          <dd className="text-espresso">{v}</dd>
                        </div>
                      ))}
                    </dl>
                  </Accordion>
                )}
                <Accordion title="Delivery & refunds">
                  <p>
                    This is a digital product. Nothing is shipped: after payment your files are ready to download from the order page and My Account.{' '}
                    <Link to="/pages/shipping-policy" className="underline decoration-ember underline-offset-4">
                      Delivery policy
                    </Link>
                  </p>
                  <p className="mt-3">
                    Because files can’t be returned once downloaded, refunds are given for duplicate payments, faulty files or files that never reached you.{' '}
                    <Link to="/pages/refund-policy" className="underline decoration-ember underline-offset-4">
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
        title="You may also like"
        catalog={catalog}
        select={(items) => byNewest(items.filter((i) => i.id !== p.id))}
        limit={8}
        layout="rail"
        action={{ label: 'View all', to: '/shop' }}
      />

      {/* Mobile: price, type and size, and the buy buttons stay pinned to the bottom. */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-ember/40 bg-ivory/95 px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-[0_-8px_24px_-12px_rgba(48,36,31,0.25)] backdrop-blur-md sm:px-8 lg:hidden">
        <div className="mb-3 flex items-end justify-between gap-3">
          <Price price={p.price} originalPrice={p.originalPrice} discount={p.discount} currency={p.currency} size="lg" />
          {files && (
            <p className="flex min-w-0 shrink items-center gap-1.5 pb-1 text-right text-xs text-espresso/75">
              <FileText size={13} strokeWidth={1.3} className="shrink-0" aria-hidden />
              <span className="truncate">{files}</span>
            </p>
          )}
        </div>
        <div className="flex gap-3">{buyButtons}</div>
      </div>
    </>
  )
}
