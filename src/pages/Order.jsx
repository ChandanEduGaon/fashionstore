import { useEffect, useRef, useState } from 'react'
import { Link, Navigate, useLocation, useParams, useSearchParams } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Check, Clock, Download, LoaderCircle, X } from 'lucide-react'
import ProductImage from '../components/ui/ProductImage'
import { ErrorState } from '../components/ui/States'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'
import { fetchOrder, isDemoOrderId } from '../lib/shop'
import { formatPrice } from '../lib/format'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const rupees = (paise) => formatPrice(paise / 100)
const POLL_MS = 2500
const MAX_POLLS = 10

const COPY = {
  paid: { icon: Check, eyebrow: 'Order confirmed', title: 'Thank you.', text: 'Your payment was successful. Your files are below, and we’ve also emailed the download links to you.' },
  pending: { icon: Clock, eyebrow: 'Confirming payment', title: 'Almost there', text: 'We’re confirming your payment with the bank. This usually takes a few seconds.' },
  failed: { icon: X, eyebrow: 'Payment not completed', title: 'Payment didn’t go through', text: 'The payment wasn’t completed. Your bag is saved, so you can try again.' },
  cancelled: { icon: X, eyebrow: 'Payment not completed', title: 'Payment couldn’t start', text: 'We couldn’t start the payment, so nothing was charged. Your bag is saved. Please try again in a moment.' },
  expired: { icon: X, eyebrow: 'Session expired', title: 'Payment session expired', text: 'This payment link has expired. Your bag is saved. Please check out again.' },
}

const dateTime = (v) => new Date(v).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

function Downloads({ order }) {
  const files = order.downloads
  return (
    <section aria-labelledby="downloads-title" className="mx-auto mt-14 max-w-2xl border border-champagne/60 p-6 sm:p-8">
      <h2 id="downloads-title" className="font-serif text-2xl">Your downloads</h2>
      {files.length ? (
        <ul className="mt-5 divide-y divide-champagne/30">
          {files.map((f, i) => (
            <li key={i} className="flex items-center justify-between gap-4 py-4">
              <div className="min-w-0">
                <p className="text-sm leading-snug">{f.name}</p>
                <p className="mt-1 text-xs text-espresso/70">
                  {[f.format, f.size, f.expiresAt && `Link valid until ${dateTime(f.expiresAt)}`].filter(Boolean).join(' · ')}
                </p>
              </div>
              <a href={f.url} className="btn-primary min-h-11 shrink-0 gap-2 px-5" rel="noopener" download>
                <Download size={14} aria-hidden /> Download
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm leading-relaxed text-espresso/75">
          Your files are being prepared. They’ll appear here and in your email within a few minutes. Not there after an hour? Write to us and we’ll send them straight away.
        </p>
      )}
      <p className="mt-5 text-xs text-espresso/70">
        Download links can be opened again from My Account. For your personal use only; please don’t share or resell the files.
      </p>
    </section>
  )
}

export default function Order() {
  const params = useParams()
  const [search] = useSearchParams()
  const id = params.id || search.get('order')
  const demo = isDemoOrderId(id)
  const isReturn = !params.id
  const { user, ready } = useAuth()
  const { clearCart } = useStore()
  const location = useLocation()
  const [state, setState] = useState({ order: null, error: null, loading: true })
  const [polls, setPolls] = useState(0)
  const cleared = useRef(false)

  useDocumentTitle(state.order?.status === 'paid' ? 'Order confirmed' : 'Your order')

  useEffect(() => {
    if (!ready || (!user && !demo) || !id) return
    const controller = new AbortController()
    // refresh=1 makes the server re-check the payment with Cashfree (never trusts the URL).
    fetchOrder(id, controller.signal)
      .then((order) => {
        if (order?.paymentError) console.warn('[order] payment error from backend:', order.paymentError)
        setState({ order, error: null, loading: false })
      })
      .catch((error) => error?.name !== 'AbortError' && setState({ order: null, error, loading: false }))
    return () => controller.abort()
  }, [id, ready, user, polls])

  const status = state.order?.status

  useEffect(() => {
    if (status === 'pending' && polls < MAX_POLLS) {
      const t = setTimeout(() => setPolls((p) => p + 1), POLL_MS)
      return () => clearTimeout(t)
    }
  }, [status, polls])

  useEffect(() => {
    if (status === 'paid' && isReturn && !cleared.current) {
      cleared.current = true
      clearCart()
    }
  }, [status, isReturn, clearCart])

  if (!ready) return <div className="min-h-[60vh]" aria-busy="true" />
  if (!user && !demo) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />
  if (!id) return <Navigate to="/account" replace />

  if (state.loading && !state.order)
    return (
      <div className="flex min-h-[60vh] items-center justify-center" role="status">
        <LoaderCircle className="animate-spin" size={22} aria-label="Loading order" />
      </div>
    )

  if (state.error && !state.order)
    return (
      <div className="container-luxe py-20">
        <ErrorState title={state.error.status === 404 ? 'Order not found' : 'Couldn’t load your order'} message={state.error.message} onRetry={() => setPolls((p) => p + 1)} />
      </div>
    )

  const o = state.order
  const copy = COPY[o.status] || COPY.pending
  const Icon = copy.icon

  return (
    <div className="container-luxe pt-12 pb-24 lg:pt-16">
      {o.isDemo && (
        <p className="mx-auto mb-8 max-w-2xl border border-dashed border-champagne px-4 py-2 text-center text-xs text-espresso/80">
          Sample order for previewing in development. It isn’t a real order and doesn’t appear on the live site.
        </p>
      )}
      <motion.header initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="mx-auto max-w-2xl text-center">
        <span className={`mx-auto flex h-14 w-14 items-center justify-center rounded-full border ${o.status === 'paid' ? 'border-espresso bg-espresso text-ivory' : 'border-champagne'}`}>
          {o.status === 'pending' ? <LoaderCircle size={20} className="animate-spin" aria-hidden /> : <Icon size={20} strokeWidth={1.5} aria-hidden />}
        </span>
        <p className="label mt-6 text-espresso/70">{copy.eyebrow}</p>
        <h1 className="mt-3 font-serif text-5xl leading-none sm:text-6xl">{copy.title}</h1>
        <p className="mx-auto mt-5 max-w-md text-[0.9375rem] leading-relaxed text-espresso/75">
          {o.status === 'failed' && o.paymentMessage ? `${o.paymentMessage}. ` : ''}
          {copy.text}
        </p>
        <p className="mt-4 text-xs text-espresso/70 tabular-nums">Order {o.id}</p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          {o.status === 'failed' || o.status === 'expired' || o.status === 'cancelled' ? (
            <Link to="/checkout" className="btn-primary">Try again</Link>
          ) : o.status === 'pending' && polls >= MAX_POLLS ? (
            <button type="button" onClick={() => setPolls(0)} className="btn-primary">Check again</button>
          ) : null}
          <Link to="/account" className="btn-outline">View my orders</Link>
          {o.status === 'paid' && <Link to="/shop?view=new" className="btn-primary">Continue shopping</Link>}
        </div>
      </motion.header>

      {o.status === 'paid' && <Downloads order={o} />}

      <div className="mx-auto mt-16 grid max-w-4xl gap-10 border-t border-champagne/50 pt-10 md:grid-cols-5">
        <section className="md:col-span-3" aria-label="Items">
          <h2 className="label mb-4">Items</h2>
          <ul className="divide-y divide-champagne/30">
            {o.items.map((i, idx) => (
              <li key={idx} className="flex gap-4 py-4">
                <Link to={`/product/${encodeURIComponent(i.productId)}`} className="w-16 shrink-0">
                  <ProductImage sources={i.image ? [i.image] : []} alt="" className="aspect-[3/4]" />
                </Link>
                <div className="min-w-0 flex-1">
                  {i.brand && <p className="label text-[0.625rem] text-espresso/70">{i.brand}</p>}
                  <p className="line-clamp-2 text-sm">{i.name}</p>
                </div>
                <p className="text-sm tabular-nums">{rupees(i.unitPaise * i.quantity)}</p>
              </li>
            ))}
          </ul>
        </section>
        <aside className="space-y-8 md:col-span-2">
          {(o.name || o.email) && (
            <div>
              <h2 className="label mb-4">Billed to</h2>
              <p className="text-sm leading-relaxed text-espresso/85">
                {[o.name, o.email, o.phone && `+91 ${o.phone}`].filter(Boolean).map((v) => (
                  <span key={v} className="block">{v}</span>
                ))}
              </p>
            </div>
          )}
          <dl className="space-y-2 border-t border-champagne/50 pt-6 text-sm">
            <div className="flex justify-between">
              <dt className="text-espresso/75">Subtotal</dt>
              <dd className="tabular-nums">{rupees(o.subtotalPaise)}</dd>
            </div>
            {o.discountPaise > 0 && (
              <div className="flex justify-between">
                <dt className="text-espresso/75">Coupon{o.couponCode ? ` ${o.couponCode}` : ''}</dt>
                <dd className="tabular-nums">−{rupees(o.discountPaise)}</dd>
              </div>
            )}
            <div className="flex items-baseline justify-between pt-2">
              <dt className="label">{o.status === 'paid' ? 'Paid' : 'Total'}</dt>
              <dd className="font-serif text-2xl tabular-nums">{rupees(o.totalPaise)}</dd>
            </div>
          </dl>
        </aside>
      </div>
    </div>
  )
}
