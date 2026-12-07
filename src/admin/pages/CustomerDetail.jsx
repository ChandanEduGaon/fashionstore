import { Link, useNavigate, useParams } from 'react-router-dom'
import { ArrowLeft, Download, IndianRupee, Mail, Phone, ShoppingBag } from 'lucide-react'
import { admin, ago, count, dateShort, dateTime, rupees, unwrap } from '../api'
import { Card, Empty, ErrorNote, PageHeader, Spinner, Stat, StatusBadge, Table, Td, Th, useLoad } from '../ui'

export default function CustomerDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { data, error, loading, reload } = useLoad((signal) => admin(`/users/${encodeURIComponent(id)}`, { signal }).then(unwrap), [id])

  if (loading && !data) return <Spinner />
  if (error && !data)
    return (
      <div className="space-y-4">
        <Link to="/admin/customers" className="inline-flex items-center gap-2 text-sm text-espresso/60 hover:text-espresso">
          <ArrowLeft size={14} /> Customers
        </Link>
        <ErrorNote error={error} onRetry={reload} />
      </div>
    )

  const u = data.user || data
  const orders = data.orders || u.orders_list || []
  const downloads = data.download_count ?? data.downloads ?? u.download_count

  return (
    <>
      <PageHeader
        back={
          <Link to="/admin/customers" className="mb-4 inline-flex items-center gap-2 text-xs text-espresso/55 hover:text-espresso">
            <ArrowLeft size={13} /> Customers
          </Link>
        }
        eyebrow={`Customer since ${dateShort(u.created_at)}`}
        title={u.name || u.email}
        description={
          <span className="flex flex-wrap gap-x-5 gap-y-1">
            {u.email && (
              <a href={`mailto:${u.email}`} className="inline-flex items-center gap-1.5 hover:text-espresso">
                <Mail size={13} /> {u.email}
              </a>
            )}
            {u.phone && (
              <span className="inline-flex items-center gap-1.5">
                <Phone size={13} /> +91 {u.phone}
              </span>
            )}
            {u.last_login_at && <span>Last signed in {ago(u.last_login_at)}</span>}
          </span>
        }
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Stat label="Total spent" icon={IndianRupee} value={rupees(u.total_spent ?? 0)} hint={u.last_purchase_at ? `Last purchase ${ago(u.last_purchase_at)}` : 'No purchases yet'} />
        <Stat label="Paid orders" icon={ShoppingBag} value={count(u.paid_orders ?? 0)} hint={u.orders != null ? `${u.orders} checkouts in total` : null} />
        <Stat label="Downloads" icon={Download} value={count(typeof downloads === 'number' ? downloads : 0)} hint="Files downloaded" />
      </div>

      <Card title="Orders" bodyClass="" className="mt-6">
        {orders.length === 0 ? (
          <Empty icon={ShoppingBag} title="No orders yet" />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Order</Th>
                <Th>Items</Th>
                <Th>Status</Th>
                <Th className="text-right">Total</Th>
              </tr>
            </thead>
            <tbody>
              {orders.map((o) => (
                <tr key={o.id} onClick={() => navigate(`/admin/orders/${encodeURIComponent(o.id)}`)} className="cursor-pointer transition-colors hover:bg-espresso/[0.025]">
                  <Td>
                    <p className="font-medium tabular-nums">{o.id}</p>
                    <p className="text-xs text-espresso/50">{dateTime(o.created_at)}</p>
                  </Td>
                  <Td className="max-w-[18rem] truncate text-espresso/80">{(o.items || []).map((i) => i.name).join(', ') || '–'}</Td>
                  <Td>
                    <StatusBadge status={o.status} />
                  </Td>
                  <Td className="text-right font-medium tabular-nums">{rupees(o.total)}</Td>
                </tr>
              ))}
            </tbody>
          </Table>
        )}
      </Card>
    </>
  )
}
