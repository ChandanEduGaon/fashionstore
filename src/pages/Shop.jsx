import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { ChevronDown, LoaderCircle, X } from 'lucide-react'
import ProductGrid from '../components/product/ProductGrid'
import { EmptyState, ErrorState, ProductGridSkeleton } from '../components/ui/States'
import { fetchProducts, MAX_LIMIT } from '../lib/api'
import { categoryPath, toCategory, useCategories } from '../lib/categories'
import { SORTS, VIEWS, dedupe, displayable } from '../lib/merchandising'
import { useSeo } from '../hooks/useSeo'
import { SHOP_SEO } from '../lib/seoContent'
import { collectionLd } from '../lib/seo'

const PAGE_SIZE = 24

export default function Shop() {
  const [params, setParams] = useSearchParams()
  const q = params.get('q')?.trim() || ''
  const categories = useCategories()
  const categoryName = params.get('category')?.trim() || ''
  const category = useMemo(
    () => (categoryName ? categories.find((c) => c.slug === categoryName) || toCategory(categoryName) : null),
    [categoryName, categories],
  )
  const view = VIEWS[params.get('view')] ? params.get('view') : null
  const sort = SORTS[params.get('sort')] ? params.get('sort') : 'featured'

  const [state, setState] = useState({ items: [], total: 0, offset: 0, loading: true, loadingMore: false, error: null })
  const [nonce, setNonce] = useState(0)
  const controllerRef = useRef(null)

  // Derived views (new / best / sale) need the widest possible set to rank.
  const pageSize = view ? MAX_LIMIT : PAGE_SIZE

  useEffect(() => {
    controllerRef.current?.abort()
    const controller = new AbortController()
    controllerRef.current = controller
    const { signal } = controller
    setState({ items: [], total: 0, offset: 0, loading: true, loadingMore: false, error: null })

    const run = category
      ? fetchProducts({ category: categoryName, limit: MAX_LIMIT }, { signal }).then((r) => {
          const items = displayable(r.items)
          return { items, total: items.length, offset: items.length }
        })
      : fetchProducts({ q: q || undefined, limit: pageSize, offset: 0 }, { signal }).then((r) => ({
          items: displayable(r.items),
          total: r.total,
          offset: r.offset + r.items.length,
        }))

    run
      .then((r) => !signal.aborted && setState({ ...r, loading: false, loadingMore: false, error: null }))
      .catch((error) => {
        if (signal.aborted || error?.name === 'AbortError') return
        setState((s) => ({ ...s, loading: false, error }))
      })
    return () => controller.abort()
  }, [q, categoryName, pageSize, nonce])

  async function loadMore() {
    const signal = controllerRef.current?.signal
    setState((s) => ({ ...s, loadingMore: true }))
    try {
      const r = await fetchProducts({ q: q || undefined, limit: pageSize, offset: state.offset }, { signal })
      setState((s) => ({
        ...s,
        items: dedupe([s.items, displayable(r.items)]),
        total: r.total,
        offset: s.offset + r.items.length,
        loadingMore: false,
      }))
    } catch (error) {
      if (error?.name === 'AbortError') return
      setState((s) => ({ ...s, loadingMore: false, error }))
    }
  }

  const products = useMemo(() => {
    let list = state.items
    if (view) list = VIEWS[view].apply(list)
    if (sort !== 'featured') list = SORTS[sort].apply(list)
    return list
  }, [state.items, view, sort])

  const title = category?.title || (q ? `“${q}”` : view ? VIEWS[view].title : 'All Products')
  useSeo({
    title: category ? `${category.title}: Digital Downloads` : q ? `Search: ${q}` : view ? `${VIEWS[view].title}: Ebooks & Digital Products` : SHOP_SEO.title,
    description: category
      ? `Shop ${category.title} at Ivana’s Store. Secure payment and instant download.`
      : SHOP_SEO.description,
    path: category ? categoryPath(category.slug) : view ? `/shop?view=${view}` : '/shop',
    noindex: Boolean(q) || params.has('sort'),
    jsonLd: !category && !q && !view ? collectionLd('Shop ebooks and digital products', '/shop', SHOP_SEO.description) : null,
  })

  const canLoadMore = !category && !state.loading && state.offset < state.total

  function setParam(key, value) {
    const next = new URLSearchParams(params)
    if (value) next.set(key, value)
    else next.delete(key)
    setParams(next, { replace: key === 'sort' })
  }

  const chips = [
    { label: 'All', to: '/shop', active: !category && !view && !q },
    { label: 'New Releases', to: '/shop?view=new', active: view === 'new' && !category },
    { label: 'Featured', to: '/shop?view=featured', active: (view === 'featured' || view === 'best') && !category },
    ...categories.map((c) => ({ label: c.title, to: categoryPath(c.slug), active: category?.slug === c.slug })),
    { label: 'Sale', to: '/shop?view=sale', active: view === 'sale' && !category },
  ]

  return (
    <div>
      <header className="container-luxe pt-12 pb-8 text-center lg:pt-16">
        <motion.h1
          key={title}
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="font-serif text-5xl leading-none sm:text-6xl lg:text-7xl"
        >
          {title}
        </motion.h1>
        {category?.blurb && <p className="mt-4 text-sm text-espresso/70">{category.blurb}</p>}
        {!category && !q && !view && <p className="mx-auto mt-5 max-w-xl text-[0.9375rem] leading-relaxed text-espresso/75">{SHOP_SEO.intro}</p>}
      </header>

      <nav aria-label="Categories" className="border-y border-champagne/40">
        <ul className="no-scrollbar container-luxe flex gap-7 overflow-x-auto lg:justify-center">
          {chips.map((c) => (
            <li key={c.label} className="shrink-0">
              <Link
                to={c.to}
                aria-current={c.active ? 'page' : undefined}
                className={`label relative flex min-h-12 items-center text-[0.625rem] transition-colors ${c.active ? 'text-espresso' : 'text-espresso/70 hover:text-espresso'}`}
              >
                {c.label}
                {c.active && <motion.span layoutId="shop-chip" className="absolute inset-x-0 bottom-0 h-px bg-champagne" />}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <div className="container-luxe pt-6 pb-24">
        <div className="mb-8 flex items-center justify-between gap-4">
          <p className="text-xs text-espresso/70" aria-live="polite">
            {state.loading ? 'Loading' : `${products.length} ${products.length === 1 ? 'product' : 'products'}`}
            {q && !state.loading && (
              <button type="button" onClick={() => setParam('q', null)} className="ml-3 inline-flex items-center gap-1 underline decoration-champagne underline-offset-4">
                Clear search <X size={12} aria-hidden />
              </button>
            )}
          </p>
          <label className="relative flex items-center gap-2">
            <span className="label hidden text-[0.625rem] text-espresso/70 sm:inline">Sort</span>
            <select
              value={sort}
              onChange={(e) => setParam('sort', e.target.value === 'featured' ? null : e.target.value)}
              className="min-h-10 cursor-pointer appearance-none bg-transparent pr-6 text-sm focus:outline-none"
              aria-label="Sort products"
            >
              {Object.entries(SORTS).map(([key, s]) => (
                <option key={key} value={key}>
                  {s.label}
                </option>
              ))}
            </select>
            <ChevronDown size={14} strokeWidth={1.3} className="pointer-events-none absolute right-0" aria-hidden />
          </label>
        </div>

        {state.loading ? (
          <ProductGridSkeleton count={8} columns="grid-cols-2 md:grid-cols-3 lg:grid-cols-4" />
        ) : state.error && !state.items.length ? (
          <ErrorState title="We couldn’t load the collection" message={state.error.message} onRetry={() => setNonce((n) => n + 1)} />
        ) : products.length === 0 ? (
          q || category || view === 'sale' ? (
            <EmptyState
              title={q ? `Nothing found for “${q}”` : view === 'sale' ? 'Nothing on sale right now' : `No ${category.title.toLowerCase()} just yet`}
              message={q ? 'Try a different word, or browse the full collection.' : 'We add new products often, so please check back soon.'}
              action={{ label: 'Browse all products', to: '/shop' }}
            />
          ) : (
            <EmptyState
              title="The new collection is arriving"
              message="We’re adding new products right now. They’ll show up here as soon as they’re ready."
              action={{ label: 'Join the list', to: '/#newsletter' }}
            />
          )
        ) : (
          <>
            <ProductGrid products={products} columns="grid-cols-2 md:grid-cols-3 lg:grid-cols-4" priorityCount={4} />
            {state.error && <p className="mt-10 text-center text-sm text-espresso/70" role="alert">{state.error.message}</p>}
            {canLoadMore && (
              <div className="mt-16 flex flex-col items-center gap-4">
                <p className="text-xs text-espresso/70 tabular-nums">
                  Viewed {Math.min(state.offset, state.total)} of {state.total}
                </p>
                <div className="h-px w-40 bg-espresso/10">
                  <div className="h-px bg-champagne" style={{ width: `${(Math.min(state.offset, state.total) / state.total) * 100}%` }} />
                </div>
                <button type="button" onClick={loadMore} disabled={state.loadingMore} className="btn-outline mt-2 min-w-48">
                  {state.loadingMore ? <LoaderCircle size={16} className="animate-spin" aria-label="Loading" /> : 'Load more'}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}
