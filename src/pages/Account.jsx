import { Link } from 'react-router-dom'
import { ArrowRight, LoaderCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'
import { useAsync } from '../hooks/useAsync'
import { useSeo } from '../hooks/useSeo'
import { EmptyState, ErrorState } from '../components/ui/States'
import { fetchLibrary, fetchOrders } from '../lib/shop'
import ProductImage from '../components/ui/ProductImage'
import DownloadList from '../components/order/DownloadList'
import { formatPrice } from '../lib/format'
import { LogoImage } from '../components/ui/Logo'
import Wrappable from '../components/ui/Wrappable'
import KeepWords from '../components/ui/KeepWords'

const STATUS = { paid: 'Ready to download', pending: 'Awaiting payment', failed: 'Payment failed', expired: 'Expired', cancelled: 'Not completed' }
const date = (ms) => new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

function Library() {
  const { data, error, loading, reload } = useAsync((signal) => fetchLibrary(signal), [])
  if (loading)
    return (
      <div className="flex justify-center py-16" role="status">
        <LoaderCircle className="animate-spin" size={20} aria-label="Loading your downloads" />
      </div>
    )
  if (error) return <ErrorState title="Couldn’t load your downloads" message={error.message} onRetry={reload} />
  if (!data.length)
    return <EmptyState title="Nothing to download yet" message="Products you buy appear here, ready to download any time." action={{ label: 'Browse new releases', to: '/shop?view=new' }} />
  return (
    <ul className="divide-y divide-champagne/40 border-y border-champagne/40">
      {data.map((x) => (
        <li key={`${x.orderId}:${x.productId}`} className="grid gap-5 py-6 sm:grid-cols-[5rem_minmax(0,1fr)] sm:gap-6">
          <Link to={`/product/${encodeURIComponent(x.productId)}`} className="hidden w-20 sm:block">
            <ProductImage sources={x.image ? [x.image] : []} alt="" className="aspect-[3/4]" />
          </Link>
          <div className="min-w-0">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <p className="font-serif text-xl leading-snug"><KeepWords text={x.name} /></p>
              <Link to={`/account/orders/${encodeURIComponent(x.orderId)}`} className="text-xs text-espresso/70 underline decoration-champagne underline-offset-4">
                {x.purchasedAt ? `Bought ${date(x.purchasedAt)}` : 'View order'}
              </Link>
            </div>
            <div className="mt-2">
              <DownloadList orderId={x.orderId} downloads={x.downloads} compact />
            </div>
          </div>
        </li>
      ))}
    </ul>
  )
}

function Orders() {
  const { data, error, loading, reload } = useAsync((signal) => fetchOrders(signal), [])
  if (loading)
    return (
      <div className="flex justify-center py-16" role="status">
        <LoaderCircle className="animate-spin" size={20} aria-label="Loading orders" />
      </div>
    )
  if (error) return <ErrorState title="Couldn’t load your orders" message={error.message} onRetry={reload} />
  if (!data.length)
    return <EmptyState title="No orders yet" message="When you place an order, it will appear here." action={{ label: 'Start shopping', to: '/shop?view=new' }} />
  return (
    <ul className="divide-y divide-champagne/40 border-y border-champagne/40">
      {data.map((o) => (
        <li key={o.id}>
          {/* Phones: [order no. · price] / [date] / [status · arrow]. From sm: one row. */}
          <Link
            to={`/account/orders/${encodeURIComponent(o.id)}`}
            className="group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-3 py-5 sm:grid-cols-[minmax(0,1fr)_auto_7rem_auto] sm:gap-x-6"
          >
            <div className="min-w-0 sm:order-1">
              <p className="flex flex-wrap items-center gap-x-2 text-sm font-medium tabular-nums">
                <span><Wrappable text={o.id} /></span>
                {o.isDemo && <span className="label text-[0.5625rem] text-champagne">Sample</span>}
              </p>
              <p className="mt-1 text-xs whitespace-nowrap text-espresso/70">
                {date(o.createdAt)} · {o.items.length} {o.items.length === 1 ? 'product' : 'products'}
              </p>
            </div>
            <span className="self-start text-right font-serif text-xl whitespace-nowrap tabular-nums sm:order-3 sm:self-center">{formatPrice(o.totalPaise / 100)}</span>
            <span
              className={`label inline-flex items-center gap-2 justify-self-start text-[0.625rem] whitespace-nowrap sm:order-2 sm:justify-self-end ${o.status === 'paid' ? 'text-espresso' : 'text-espresso/70'}`}
            >
              <span className={`inline-block h-1.5 w-1.5 rounded-full ${o.status === 'paid' ? 'bg-champagne' : 'bg-espresso/30'}`} aria-hidden />
              {STATUS[o.status] || o.status}
            </span>
            <ArrowRight size={15} strokeWidth={1.3} className="justify-self-end transition-transform group-hover:translate-x-1 sm:order-4" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default function Account() {
  useSeo({ title: 'Account', noindex: true })
  const { user, ready, logout } = useAuth()
  const { wishlist } = useStore()

  if (!ready) return <div className="min-h-[60vh]" aria-busy="true" />

  if (!user)
    return (
      <div className="container-luxe flex flex-col items-center pt-16 pb-28 text-center lg:pt-24">
        <LogoImage variant="icon" alt="" className="mb-8 h-10" />
        <h1 className="font-serif text-5xl leading-none sm:text-6xl">Welcome</h1>
        <p className="mt-5 max-w-md text-[0.9375rem] leading-relaxed text-espresso/75">
          Sign in with your email to download your purchases and check out faster. No password needed.
        </p>
        <Link to="/login?next=/account" className="btn-primary mt-10">
          Sign in or create account
        </Link>
      </div>
    )

  return (
    <div className="container-luxe pt-12 pb-24 lg:pt-16">
      <header className="mb-12 flex flex-col gap-6 border-b border-champagne/50 pb-10 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-serif text-5xl leading-none sm:text-6xl">Hello{user.name ? `, ${user.name.split(' ')[0]}` : ''}.</h1>
          <p className="mt-3 text-sm text-espresso/70">{user.email}</p>
        </div>
        <div className="flex gap-6">
          <Link to="/wishlist" className="label link-underline">
            Wishlist ({wishlist.length})
          </Link>
          <button type="button" onClick={logout} className="label link-underline">
            Sign out
          </button>
        </div>
      </header>
      <section aria-labelledby="library-title" className="mb-16">
        <h2 id="library-title" className="mb-6 font-serif text-3xl">My downloads</h2>
        <Library />
      </section>
      <section aria-labelledby="orders-title">
        <h2 id="orders-title" className="mb-6 font-serif text-3xl">Your orders</h2>
        <Orders />
      </section>
    </div>
  )
}
