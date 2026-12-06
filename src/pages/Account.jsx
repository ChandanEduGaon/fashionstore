import { Link } from 'react-router-dom'
import { ArrowRight, LoaderCircle } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'
import { useAsync } from '../hooks/useAsync'
import { useDocumentTitle } from '../hooks/useDocumentTitle'
import { EmptyState, ErrorState } from '../components/ui/States'
import { fetchOrders } from '../lib/shop'
import { formatPrice } from '../lib/format'

const STAGE = { shipped: 'Shipped', out_for_delivery: 'Out for delivery', delivered: 'Delivered' }
const STATUS = { paid: 'Confirmed', pending: 'Awaiting payment', failed: 'Payment failed', expired: 'Expired', cancelled: 'Not completed' }
const date = (ms) => new Date(ms).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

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
              <p className="flex flex-wrap items-center gap-x-2 text-sm font-medium tabular-nums [overflow-wrap:anywhere]">
                {o.id}
                {o.isDemo && <span className="label text-[0.5625rem] text-champagne">Sample</span>}
              </p>
              <p className="mt-1 text-xs whitespace-nowrap text-espresso/70">
                {date(o.createdAt)} · {o.items.reduce((n, i) => n + i.quantity, 0)} {o.items.length === 1 && o.items[0].quantity === 1 ? 'piece' : 'pieces'}
              </p>
            </div>
            <span className="self-start text-right font-serif text-xl whitespace-nowrap tabular-nums sm:order-3 sm:self-center">{formatPrice(o.totalPaise / 100)}</span>
            <span
              className={`label inline-flex items-center gap-2 justify-self-start text-[0.625rem] whitespace-nowrap sm:order-2 sm:justify-self-end ${o.status === 'paid' ? 'text-espresso' : 'text-espresso/70'}`}
            >
              <span className={`inline-block h-1.5 w-1.5 rounded-full ${o.status === 'paid' ? 'bg-champagne' : 'bg-espresso/30'}`} aria-hidden />
              {(o.status === 'paid' && STAGE[o.tracking?.stageKey]) || STATUS[o.status] || o.status}
            </span>
            <ArrowRight size={15} strokeWidth={1.3} className="justify-self-end transition-transform group-hover:translate-x-1 sm:order-4" aria-hidden />
          </Link>
        </li>
      ))}
    </ul>
  )
}

export default function Account() {
  useDocumentTitle('Account')
  const { user, ready, logout } = useAuth()
  const { wishlist } = useStore()

  if (!ready) return <div className="min-h-[60vh]" aria-busy="true" />

  if (!user)
    return (
      <div className="container-luxe flex flex-col items-center pt-16 pb-28 text-center lg:pt-24">
        <span className="mb-8 h-12 w-px bg-champagne" aria-hidden />
        <p className="label text-espresso/70">My Account</p>
        <h1 className="mt-4 font-serif text-5xl leading-none sm:text-6xl">Welcome</h1>
        <p className="mt-5 max-w-md text-[0.9375rem] leading-relaxed text-espresso/75">
          Sign in with your email to track orders and check out faster. No password needed.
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
          <p className="label text-espresso/70">My Account</p>
          <h1 className="mt-4 font-serif text-5xl leading-none sm:text-6xl">Hello{user.name ? `, ${user.name.split(' ')[0]}` : ''}.</h1>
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
      <section aria-labelledby="orders-title">
        <h2 id="orders-title" className="mb-6 font-serif text-3xl">Your orders</h2>
        <Orders />
      </section>
    </div>
  )
}
