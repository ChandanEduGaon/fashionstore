import { useMemo, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowUpRight, FileWarning, IndianRupee, Package, ShoppingBag, Users } from 'lucide-react'
import { admin, ago, count, qs, rupees, unwrap } from '../api'
import { orderCustomer, productImage } from '../model'
import { Badge, Button, Card, Empty, ErrorNote, PageHeader, Stat, StatusBadge, Table, Td, Th, useLoad } from '../ui'
import { useAdminAuth } from '../AdminAuth'

const DAYS = 30
const dayKey = (d) => `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`

/** Daily paid revenue for the last DAYS days, from paid orders. */
function useDaily(orders) {
  return useMemo(() => {
    const days = []
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    for (let i = DAYS - 1; i >= 0; i--) {
      const d = new Date(today)
      d.setDate(d.getDate() - i)
      days.push({ date: d, key: dayKey(d), total: 0, orders: 0 })
    }
    const byKey = Object.fromEntries(days.map((d) => [d.key, d]))
    for (const o of orders || []) {
      const at = o.paid_at || o.created_at
      if (!at) continue
      const slot = byKey[dayKey(new Date(at))]
      if (slot) {
        slot.total += Number(o.total) || 0
        slot.orders += 1
      }
    }
    return days
  }, [orders])
}

function niceMax(v) {
  if (v <= 0) return 1000
  const p = 10 ** Math.floor(Math.log10(v))
  const n = v / p
  return (n <= 1 ? 1 : n <= 2 ? 2 : n <= 5 ? 5 : 10) * p
}
const tick = (v) => (v >= 100000 ? `₹${(v / 100000).toFixed(v % 100000 ? 1 : 0)}L` : v >= 10000 ? `₹${Math.round(v / 1000)}K` : `₹${v.toLocaleString('en-IN')}`)

/** Single-series column chart: one bronze hue, 4px rounded tops, hover tooltip, table view for screen readers. */
function RevenueChart({ days }) {
  const [hover, setHover] = useState(null)
  const max = niceMax(Math.max(...days.map((d) => d.total)))
  const ticks = [0, 0.25, 0.5, 0.75, 1].map((f) => Math.round(max * f))
  const total = days.reduce((n, d) => n + d.total, 0)
  const label = (d) => d.date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })

  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <p className="font-serif text-[2.25rem] leading-none tabular-nums">{rupees(total)}</p>
          <p className="mt-1.5 text-xs text-espresso/55">Paid revenue, last {DAYS} days</p>
        </div>
        {hover != null && (
          <div className="text-right text-xs">
            <p className="font-medium tabular-nums">{rupees(days[hover].total)}</p>
            <p className="text-espresso/55">
              {label(days[hover])} · {days[hover].orders} {days[hover].orders === 1 ? 'order' : 'orders'}
            </p>
          </div>
        )}
      </div>
      <div className="mt-6 flex gap-3" aria-hidden>
        <div className="flex h-48 flex-col justify-between pb-0 text-right text-[0.625rem] text-espresso/45 tabular-nums">
          {[...ticks].reverse().map((t) => (
            <span key={t} className="-translate-y-1/2 leading-none first:translate-y-0 last:translate-y-0">
              {tick(t)}
            </span>
          ))}
        </div>
        <div className="relative h-48 flex-1">
          {ticks.map((t) => (
            <div key={t} className="absolute inset-x-0 border-t border-espresso/[0.07]" style={{ bottom: `${(t / max) * 100}%` }} />
          ))}
          <div className="absolute inset-0 flex items-end gap-[2px]" onMouseLeave={() => setHover(null)}>
            {days.map((d, i) => (
              <div key={d.key} className="relative flex h-full flex-1 items-end justify-center" onMouseEnter={() => setHover(i)}>
                <div
                  className="w-full max-w-6 rounded-t-[4px] transition-[height,opacity] duration-500"
                  style={{ height: `${d.total ? Math.max(2, (d.total / max) * 100) : 0}%`, background: '#9a7a4f', opacity: hover == null || hover === i ? 1 : 0.45 }}
                />
                {hover === i && <div className="absolute inset-y-0 -z-0 w-full rounded bg-espresso/[0.04]" />}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="mt-2 ml-12 flex justify-between text-[0.625rem] text-espresso/45" aria-hidden>
        <span>{label(days[0])}</span>
        <span>{label(days[Math.floor(days.length / 2)])}</span>
        <span>Today</span>
      </div>
      <table className="sr-only">
        <caption>Paid revenue per day, last {DAYS} days</caption>
        <thead>
          <tr>
            <th>Date</th>
            <th>Revenue</th>
            <th>Orders</th>
          </tr>
        </thead>
        <tbody>
          {days.map((d) => (
            <tr key={d.key}>
              <td>{label(d)}</td>
              <td>{rupees(d.total)}</td>
              <td>{d.orders}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  )
}

const STATUS_ORDER = ['paid', 'pending_payment', 'payment_failed', 'cancelled', 'refunded']

export default function Dashboard() {
  const { admin: me } = useAdminAuth()
  const navigate = useNavigate()
  const recent = useLoad((signal) => admin(`/orders${qs({ limit: 8 })}`, { signal }), [])
  const paid = useLoad((signal) => admin(`/orders${qs({ status: 'paid', limit: 200 })}`, { signal }), [])
  const products = useLoad((signal) => admin('/products', { signal }).then(unwrap), [])

  const summary = recent.data?.summary
  const days = useDaily(unwrap(paid.data))
  const list = products.data || []
  const live = list.filter((p) => p.status === 'published').length
  const drafts = list.filter((p) => p.status === 'draft')
  const noFiles = list.filter((p) => p.status !== 'archived' && !(p.files?.length > 0))
  const top = [...list].filter((p) => (p.revenue ?? 0) > 0).sort((a, b) => (b.revenue ?? 0) - (a.revenue ?? 0)).slice(0, 5)
  const byStatus = summary?.by_status || {}
  const statusTotal = STATUS_ORDER.reduce((n, s) => n + (Number(byStatus[s]) || 0), 0)
  const hour = new Date().getHours()
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening'
  const firstName = me?.name?.split(' ')[0]

  return (
    <>
      <PageHeader
        eyebrow={new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
        title={`${greeting}${firstName ? `, ${firstName}` : ''}.`}
        description="Here’s how the store is doing."
        actions={
          <Button variant="primary" icon={Package} onClick={() => navigate('/admin/products?new=1')}>
            New product
          </Button>
        }
      />

      <ErrorNote error={recent.error || products.error} onRetry={() => (recent.reload(), products.reload())} />

      <div className="mt-2 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat label="Revenue" icon={IndianRupee} value={rupees(summary?.paid_total)} hint="All paid orders" loading={recent.loading && !summary} />
        <Stat label="Paid orders" icon={ShoppingBag} value={count(byStatus.paid ?? 0)} hint={byStatus.pending_payment ? `${byStatus.pending_payment} awaiting payment` : 'Ready to download'} loading={recent.loading && !summary} />
        <Stat label="Customers" icon={Users} value={count(summary?.customers)} hint="Signed-up accounts" loading={recent.loading && !summary} />
        <Stat label="Live products" icon={Package} value={count(live)} hint={`${drafts.length} draft${drafts.length === 1 ? '' : 's'} · ${list.length} total`} loading={products.loading && !products.data} />
      </div>

      {noFiles.length > 0 && (
        <div className="mt-4 flex flex-col gap-3 rounded-xl border border-champagne/50 bg-champagne/10 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-3 text-sm">
            <FileWarning size={17} strokeWidth={1.6} className="mt-0.5 shrink-0" aria-hidden />
            <span>
              <span className="font-medium">{noFiles.length === 1 ? '1 product has' : `${noFiles.length} products have`} no files yet</span>, so {noFiles.length === 1 ? 'it' : 'they'} can’t be published. {noFiles.slice(0, 3).map((p) => p.name).join(', ')}
              {noFiles.length > 3 ? '…' : ''}
            </span>
          </p>
          <Button size="sm" onClick={() => navigate(`/admin/products/${noFiles[0].id}`)}>
            Add files
          </Button>
        </div>
      )}

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card title="Revenue" description="Hover a day for details" className="xl:col-span-2">
          {paid.loading && !paid.data ? <div className="h-64 animate-pulse rounded-lg bg-espresso/[0.04]" /> : <RevenueChart days={days} />}
        </Card>

        <Card title="Orders by status" action={<Link to="/admin/orders" className="text-xs text-espresso/60 hover:text-espresso">All orders</Link>}>
          {statusTotal === 0 ? (
            <p className="py-6 text-center text-sm text-espresso/55">No orders yet.</p>
          ) : (
            <ul className="space-y-4">
              {STATUS_ORDER.map((s) => {
                const n = Number(byStatus[s]) || 0
                return (
                  <li key={s}>
                    <Link to={`/admin/orders?status=${s}`} className="group block">
                      <div className="flex items-center justify-between text-sm">
                        <StatusBadge status={s} />
                        <span className="tabular-nums text-espresso/70 group-hover:text-espresso">{count(n)}</span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-espresso/[0.06]">
                        <div className="h-full rounded-full" style={{ width: `${(n / statusTotal) * 100}%`, background: s === 'paid' ? '#30241f' : '#b99a72' }} />
                      </div>
                    </Link>
                  </li>
                )
              })}
            </ul>
          )}
        </Card>
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Card title="Recent orders" className="xl:col-span-2" bodyClass="" action={<Link to="/admin/orders" className="inline-flex items-center gap-1 text-xs text-espresso/60 hover:text-espresso">View all <ArrowUpRight size={12} /></Link>}>
          {unwrap(recent.data)?.length === 0 ? (
            <Empty icon={ShoppingBag} title="No orders yet" message="New orders will show up here as soon as they come in." />
          ) : (
            <Table>
              <thead>
                <tr>
                  <Th>Order</Th>
                  <Th>Customer</Th>
                  <Th>Status</Th>
                  <Th className="text-right">Total</Th>
                </tr>
              </thead>
              <tbody>
                {(unwrap(recent.data) || []).map((o) => {
                  const c = orderCustomer(o)
                  return (
                    <tr key={o.id} onClick={() => navigate(`/admin/orders/${encodeURIComponent(o.id)}`)} className="cursor-pointer transition-colors hover:bg-espresso/[0.025]">
                      <Td>
                        <p className="font-medium tabular-nums">{o.id}</p>
                        <p className="text-xs text-espresso/50">{ago(o.created_at)}</p>
                      </Td>
                      <Td>
                        <p className="max-w-[14rem] truncate">{c.name || c.email || '–'}</p>
                        {c.name && <p className="max-w-[14rem] truncate text-xs text-espresso/50">{c.email}</p>}
                      </Td>
                      <Td>
                        <StatusBadge status={o.status} />
                      </Td>
                      <Td className="text-right font-medium tabular-nums">{rupees(o.total)}</Td>
                    </tr>
                  )
                })}
              </tbody>
            </Table>
          )}
        </Card>

        <Card title="Top products" description="By revenue" bodyClass="p-2">
          {top.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-espresso/55">Sales will rank your products here.</p>
          ) : (
            <ol>
              {top.map((p, i) => (
                <li key={p.id}>
                  <Link to={`/admin/products/${p.id}`} className="flex items-center gap-3 rounded-lg p-3 transition-colors hover:bg-espresso/[0.03]">
                    <span className="w-4 text-xs text-espresso/40 tabular-nums">{i + 1}</span>
                    <span className="h-11 w-9 shrink-0 overflow-hidden rounded bg-espresso/[0.06]">
                      {productImage(p) && <img src={productImage(p)} alt="" className="h-full w-full object-cover" />}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-sm">{p.name}</span>
                      <span className="text-xs text-espresso/50 tabular-nums">{count(p.sold ?? 0)} sold</span>
                    </span>
                    <span className="text-sm font-medium tabular-nums">{rupees(p.revenue)}</span>
                  </Link>
                </li>
              ))}
            </ol>
          )}
          {drafts.length > 0 && (
            <div className="mx-2 mt-2 mb-2 flex items-center justify-between rounded-lg bg-espresso/[0.03] px-3 py-2.5 text-xs">
              <span>
                <Badge tone="gold">{drafts.length}</Badge> <span className="ml-1 text-espresso/70">draft{drafts.length === 1 ? '' : 's'} waiting</span>
              </span>
              <Link to="/admin/products?status=draft" className="font-medium underline underline-offset-4">
                Review
              </Link>
            </div>
          )}
        </Card>
      </div>
    </>
  )
}
