import { useNavigate, useSearchParams } from 'react-router-dom'
import { IndianRupee, ShoppingBag, Users } from 'lucide-react'
import { admin, ago, count, dateTime, qs, rupees, unwrap } from '../api'
import { orderCustomer } from '../model'
import { Card, Empty, ErrorNote, PageHeader, Pagination, SearchInput, SkeletonRows, Stat, StatusBadge, Table, Tabs, Td, Th, useLoad } from '../ui'

const LIMIT = 50
const STATUSES = [
  ['all', 'All'],
  ['paid', 'Paid'],
  ['pending_payment', 'Awaiting payment'],
  ['payment_failed', 'Failed'],
  ['cancelled', 'Cancelled'],
  ['refunded', 'Refunded'],
]

export default function Orders() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const status = params.get('status') || 'all'
  const q = params.get('q') || ''
  const offset = Number(params.get('offset')) || 0

  const { data, error, loading, reload } = useLoad(
    (signal) => admin(`/orders${qs({ limit: LIMIT, offset, status: status === 'all' ? '' : status, q })}`, { signal }),
    [status, q, offset],
  )
  const rows = unwrap(data) || []
  const summary = data?.summary
  const by = summary?.by_status || {}
  const total = data?.total ?? rows.length

  const set = (patch) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) (v && v !== 'all' ? next.set(k, v) : next.delete(k))
    if (!('offset' in patch)) next.delete('offset')
    setParams(next, { replace: true })
  }

  return (
    <>
      <PageHeader eyebrow="Sales" title="Orders" description="Every checkout, paid or not. Open one to see downloads and help a customer." />
      <ErrorNote error={error} onRetry={reload} />

      <div className="mt-2 grid gap-4 sm:grid-cols-3">
        <Stat label="Paid revenue" icon={IndianRupee} value={rupees(summary?.paid_total)} loading={loading && !summary} />
        <Stat label="Paid orders" icon={ShoppingBag} value={count(by.paid ?? 0)} hint={by.pending_payment ? `${by.pending_payment} awaiting payment` : null} loading={loading && !summary} />
        <Stat label="Customers" icon={Users} value={count(summary?.customers)} loading={loading && !summary} />
      </div>

      <Card bodyClass="" className="mt-6">
        <div className="flex flex-col gap-3 border-b border-espresso/[0.07] p-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <Tabs value={status} onChange={(v) => set({ status: v })} options={STATUSES.map(([value, label]) => ({ value, label, count: value === 'all' ? null : by[value] ?? null }))} />
          <SearchInput value={q} onChange={(v) => set({ q: v })} placeholder="Order ID, email, name or phone" className="w-full lg:w-72" />
        </div>
        {!loading && rows.length === 0 ? (
          <Empty icon={ShoppingBag} title={q || status !== 'all' ? 'No matching orders' : 'No orders yet'} message={q ? 'Try another search.' : 'Orders appear here as soon as customers check out.'} />
        ) : (
          <>
            <Table>
              <thead>
                <tr>
                  <Th>Order</Th>
                  <Th>Customer</Th>
                  <Th>Items</Th>
                  <Th>Status</Th>
                  <Th className="text-right">Total</Th>
                </tr>
              </thead>
              {loading && !data ? (
                <SkeletonRows cols={5} />
              ) : (
                <tbody className={loading ? 'opacity-60' : ''}>
                  {rows.map((o) => {
                    const c = orderCustomer(o)
                    const items = o.items || []
                    return (
                      <tr key={o.id} onClick={() => navigate(`/admin/orders/${encodeURIComponent(o.id)}`)} className="cursor-pointer transition-colors hover:bg-espresso/[0.025]">
                        <Td>
                          <p className="font-medium tabular-nums">{o.id}</p>
                          <p className="text-xs text-espresso/50" title={dateTime(o.created_at)}>
                            {ago(o.created_at)}
                          </p>
                        </Td>
                        <Td>
                          <p className="max-w-[15rem] truncate">{c.name || '–'}</p>
                          <p className="max-w-[15rem] truncate text-xs text-espresso/50">{c.email || c.phone}</p>
                        </Td>
                        <Td>
                          <p className="max-w-[16rem] truncate text-espresso/80">{items[0]?.name || `${o.item_count ?? 0} items`}</p>
                          {items.length > 1 && <p className="text-xs text-espresso/50">+ {items.length - 1} more</p>}
                        </Td>
                        <Td>
                          <StatusBadge status={o.status} />
                        </Td>
                        <Td className="text-right font-medium tabular-nums">
                          {rupees(o.total)}
                          {o.coupon_code && <p className="text-[0.6875rem] font-normal text-espresso/50">{o.coupon_code}</p>}
                        </Td>
                      </tr>
                    )
                  })}
                </tbody>
              )}
            </Table>
            <Pagination offset={offset} limit={LIMIT} total={total} onChange={(o) => set({ offset: o ? String(o) : '' })} />
          </>
        )}
      </Card>
    </>
  )
}
