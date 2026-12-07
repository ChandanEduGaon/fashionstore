import { useNavigate, useSearchParams } from 'react-router-dom'
import { Users } from 'lucide-react'
import { admin, ago, count, dateShort, qs, rupees, unwrap } from '../api'
import { Card, Empty, ErrorNote, PageHeader, Pagination, SearchInput, SkeletonRows, Table, Tabs, Td, Th, useLoad } from '../ui'

const LIMIT = 50

export default function Customers() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const q = params.get('q') || ''
  const buyers = params.get('buyers') === 'true'
  const offset = Number(params.get('offset')) || 0
  const { data, error, loading, reload } = useLoad((signal) => admin(`/users${qs({ limit: LIMIT, offset, q, buyers: buyers ? 'true' : '' })}`, { signal }), [q, buyers, offset])
  const rows = unwrap(data) || []

  const set = (patch) => {
    const next = new URLSearchParams(params)
    for (const [k, v] of Object.entries(patch)) (v ? next.set(k, v) : next.delete(k))
    if (!('offset' in patch)) next.delete('offset')
    setParams(next, { replace: true })
  }

  return (
    <>
      <PageHeader eyebrow="People" title="Customers" description="Everyone who has signed in, and what they’ve bought." />
      <ErrorNote error={error} onRetry={reload} />
      <Card bodyClass="" className="mt-2">
        <div className="flex flex-col gap-3 border-b border-espresso/[0.07] p-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <Tabs
            value={buyers ? 'buyers' : 'all'}
            onChange={(v) => set({ buyers: v === 'buyers' ? 'true' : '' })}
            options={[
              { value: 'all', label: 'Everyone' },
              { value: 'buyers', label: 'Buyers only' },
            ]}
          />
          <SearchInput value={q} onChange={(v) => set({ q: v })} placeholder="Name, email or phone" className="w-full lg:w-72" />
        </div>
        {!loading && rows.length === 0 ? (
          <Empty icon={Users} title={q ? 'No matching customers' : 'No customers yet'} message={q ? 'Try another search.' : 'Customers appear here after they sign in for the first time.'} />
        ) : (
          <>
            <Table>
              <thead>
                <tr>
                  <Th>Customer</Th>
                  <Th className="text-right">Orders</Th>
                  <Th className="text-right">Spent</Th>
                  <Th>Last purchase</Th>
                  <Th>Joined</Th>
                </tr>
              </thead>
              {loading && !data ? (
                <SkeletonRows cols={5} />
              ) : (
                <tbody className={loading ? 'opacity-60' : ''}>
                  {rows.map((u) => (
                    <tr key={u.id} onClick={() => navigate(`/admin/customers/${encodeURIComponent(u.id)}`)} className="cursor-pointer transition-colors hover:bg-espresso/[0.025]">
                      <Td>
                        <div className="flex items-center gap-3">
                          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-champagne/25 font-serif text-base">{(u.name || u.email || '?')[0]?.toUpperCase()}</span>
                          <div className="min-w-0">
                            <p className="max-w-[16rem] truncate font-medium">{u.name || u.email}</p>
                            <p className="max-w-[16rem] truncate text-xs text-espresso/50">{u.name ? u.email : u.phone ? `+91 ${u.phone}` : ''}</p>
                          </div>
                        </div>
                      </Td>
                      <Td className="text-right tabular-nums">
                        {count(u.paid_orders ?? 0)}
                        {u.orders > (u.paid_orders ?? 0) && <span className="text-xs text-espresso/45"> / {u.orders}</span>}
                      </Td>
                      <Td className="text-right font-medium tabular-nums">{rupees(u.total_spent ?? 0)}</Td>
                      <Td className="text-espresso/70">{u.last_purchase_at ? ago(u.last_purchase_at) : '–'}</Td>
                      <Td className="text-espresso/70">{dateShort(u.created_at)}</Td>
                    </tr>
                  ))}
                </tbody>
              )}
            </Table>
            <Pagination offset={offset} limit={LIMIT} total={data?.total ?? rows.length} onChange={(o) => set({ offset: o ? String(o) : '' })} />
          </>
        )}
      </Card>
    </>
  )
}
