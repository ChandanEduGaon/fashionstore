import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeft, Ban, Copy, Mail, Phone, PlusCircle, RotateCcw, User } from 'lucide-react'
import { admin, bytes, dateTime, rupees, unwrap } from '../api'
import { deviceLabel, logEntry, orderCustomer } from '../model'
import { AffixInput, Badge, Button, Card, Empty, ErrorNote, Field, Modal, PageHeader, Spinner, StatusBadge, Table, Td, Th, useFeedback, useLoad } from '../ui'
import Wrappable from '../../components/ui/Wrappable'

/** An item's download state, from `downloads` (customer shape) or flat admin fields. */
function itemDownloads(item) {
  const d = item.downloads || {}
  const files = d.files || item.files || []
  const revoked = item.revoked === true || item.access === 'revoked' || d.revoked === true || (d.available === false && /revok|withdraw/i.test(d.message || ''))
  return {
    available: d.available !== false && !revoked,
    revoked,
    message: d.message ?? null,
    expiresAt: d.access_expires_at ?? item.access_expires_at ?? null,
    limit: d.download_limit_per_file ?? item.download_limit ?? null,
    files: files.map((f) => ({ id: f.id, name: f.name || 'File', size: f.size_bytes ?? f.size, used: f.downloads_used ?? 0, left: f.downloads_left ?? null })),
  }
}

function AddDownloads({ item, onClose, onDone }) {
  const [extra, setExtra] = useState('3')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  async function go() {
    const n = Number(extra)
    if (!(n > 0)) return setError(new Error('Enter how many extra downloads to give.'))
    setBusy(true)
    try {
      await onDone(n)
      onClose()
    } catch (err) {
      setError(err)
      setBusy(false)
    }
  }
  return (
    <Modal
      open={Boolean(item)}
      onClose={onClose}
      title="Add downloads"
      description={item ? `Give extra downloads of every file in “${item.name}”.` : ''}
      size="sm"
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" loading={busy} onClick={go}>
            Add downloads
          </Button>
        </>
      }
    >
      <Field label="Extra downloads per file" htmlFor="extra">
        <AffixInput id="extra" inputMode="numeric" value={extra} onChange={(e) => setExtra(e.target.value.replace(/\D/g, ''))} suffix="each" autoFocus />
      </Field>
      <div className="mt-3">
        <ErrorNote error={error} />
      </div>
    </Modal>
  )
}

export default function OrderDetail() {
  const { id } = useParams()
  const { toast, confirm } = useFeedback()
  const { data, error, loading, reload, setData } = useLoad((signal) => admin(`/orders/${encodeURIComponent(id)}`, { signal }).then(unwrap), [id])
  const [busy, setBusy] = useState(null)
  const [adding, setAdding] = useState(null)

  if (loading && !data) return <Spinner />
  if (error && !data)
    return (
      <div className="space-y-4">
        <Link to="/admin/orders" className="inline-flex items-center gap-2 text-sm text-espresso/60 hover:text-espresso">
          <ArrowLeft size={14} /> Orders
        </Link>
        <ErrorNote error={error} onRetry={reload} />
      </div>
    )

  const o = data
  const c = orderCustomer(o)
  const payments = o.payments || []
  const log = (o.download_log || []).map(logEntry)

  async function action(item, kind, body) {
    const path = `/orders/${encodeURIComponent(o.id)}/items/${encodeURIComponent(item.product_id)}/${kind}`
    setBusy(`${item.product_id}:${kind}`)
    try {
      const r = await admin(path, { method: 'POST', body })
      const next = unwrap(r)
      if (next?.id && next?.items) setData(next)
      else reload()
      toast(kind === 'revoke' ? 'Access revoked' : kind === 'restore' ? 'Access restored' : 'Downloads added')
    } catch (err) {
      toast(err.message, 'error')
      throw err
    } finally {
      setBusy(null)
    }
  }

  async function revoke(item) {
    const ok = await confirm({
      title: 'Revoke access?',
      message: `${c.name || c.email || 'The customer'} will no longer be able to download “${item.name}”. You can restore it later.`,
      confirmLabel: 'Revoke access',
    })
    if (ok) action(item, 'revoke').catch(() => {})
  }

  const copy = (text) => navigator.clipboard?.writeText(text).then(() => toast('Copied'))

  return (
    <>
      <PageHeader
        back={
          <Link to="/admin/orders" className="mb-4 inline-flex items-center gap-2 text-xs text-espresso/55 hover:text-espresso">
            <ArrowLeft size={13} /> Orders
          </Link>
        }
        eyebrow={<StatusBadge status={o.status} />}
        title={
          <span className="inline-flex items-center gap-3">
            <span className="tabular-nums">{o.id}</span>
            <button type="button" onClick={() => copy(o.id)} aria-label="Copy order ID" className="rounded-lg p-1.5 text-espresso/40 hover:bg-espresso/[0.06] hover:text-espresso">
              <Copy size={16} />
            </button>
          </span>
        }
        description={`Placed ${dateTime(o.created_at)}${o.paid_at ? ` · paid ${dateTime(o.paid_at)}` : ''}`}
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="min-w-0 space-y-6">
          <Card title="Items & downloads" bodyClass="divide-y divide-espresso/[0.07]">
            {(o.items || []).map((item) => {
              const d = itemDownloads(item)
              const k = item.product_id
              return (
                <div key={k} className="p-5 sm:p-6">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link to={`/admin/products/${encodeURIComponent(k)}`} className="font-medium hover:underline">
                        {item.name}
                      </Link>
                      <p className="mt-1 flex flex-wrap items-center gap-2 text-xs text-espresso/55">
                        <span className="tabular-nums">{rupees(item.unit_price ?? item.line_total)}</span>
                        {d.limit != null && <span>· {d.limit} downloads per file</span>}
                        {d.expiresAt && <span>· access until {dateTime(d.expiresAt)}</span>}
                        {d.revoked ? <Badge tone="outline">Revoked</Badge> : o.status === 'paid' && !d.available ? <Badge tone="muted">Unavailable</Badge> : null}
                      </p>
                      {d.message && <p className="mt-1.5 text-xs text-espresso/70">{d.message}</p>}
                    </div>
                    {o.status === 'paid' && (
                      <div className="flex flex-wrap gap-2">
                        <Button size="sm" icon={PlusCircle} onClick={() => setAdding(item)} disabled={d.revoked}>
                          Add downloads
                        </Button>
                        {d.revoked ? (
                          <Button size="sm" icon={RotateCcw} loading={busy === `${k}:restore`} onClick={() => action(item, 'restore').catch(() => {})}>
                            Restore access
                          </Button>
                        ) : (
                          <Button size="sm" variant="danger" icon={Ban} loading={busy === `${k}:revoke`} onClick={() => revoke(item)}>
                            Revoke
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                  {d.files.length > 0 ? (
                    <ul className="mt-4 space-y-2">
                      {d.files.map((f) => {
                        const total = f.left == null ? null : f.used + f.left
                        return (
                          <li key={f.id} className="flex items-center gap-4 rounded-lg bg-espresso/[0.03] px-4 py-3">
                            <div className="min-w-0 flex-1">
                              <p className="truncate text-sm">{f.name}</p>
                              <p className="text-xs text-espresso/50">{bytes(f.size)}</p>
                            </div>
                            <div className="w-36 text-right">
                              <p className="text-xs tabular-nums">
                                <span className="font-medium">{f.used}</span>
                                <span className="text-espresso/50"> {total != null ? `of ${total} used` : 'downloads · no limit'}</span>
                              </p>
                              {total != null && (
                                <div className="mt-1.5 h-1 overflow-hidden rounded-full bg-espresso/10">
                                  <div className="h-full rounded-full bg-espresso" style={{ width: `${total ? (f.used / total) * 100 : 0}%` }} />
                                </div>
                              )}
                            </div>
                          </li>
                        )
                      })}
                    </ul>
                  ) : (
                    <p className="mt-3 text-xs text-espresso/55">{o.status === 'paid' ? 'No file details for this item.' : 'Files unlock once the order is paid.'}</p>
                  )}
                </div>
              )
            })}
            <dl className="space-y-2 bg-espresso/[0.02] p-5 text-sm sm:p-6">
              <div className="flex justify-between">
                <dt className="text-espresso/60">Subtotal</dt>
                <dd className="tabular-nums">{rupees(o.subtotal)}</dd>
              </div>
              {Number(o.discount) > 0 && (
                <div className="flex justify-between">
                  <dt className="text-espresso/60">Discount{o.coupon_code ? ` (${o.coupon_code})` : ''}</dt>
                  <dd className="tabular-nums">−{rupees(o.discount)}</dd>
                </div>
              )}
              <div className="flex items-baseline justify-between border-t border-espresso/[0.08] pt-3">
                <dt className="font-medium">Total</dt>
                <dd className="font-serif text-2xl tabular-nums">{rupees(o.total)}</dd>
              </div>
            </dl>
          </Card>

          <Card title="Download activity" description="Every file download for this order" bodyClass="">
            {log.length === 0 ? (
              <Empty title="No downloads yet" message="When the customer downloads a file, it’s logged here with the time, IP address and device." />
            ) : (
              <Table>
                <thead>
                  <tr>
                    <Th>When</Th>
                    <Th>File</Th>
                    <Th>IP address</Th>
                    <Th>Device</Th>
                  </tr>
                </thead>
                <tbody>
                  {log.map((e, i) => (
                    <tr key={i}>
                      <Td className="whitespace-nowrap tabular-nums">{dateTime(e.at)}</Td>
                      <Td className="max-w-[16rem] truncate">{e.file || '–'}</Td>
                      <Td className="font-mono text-xs">{e.ip || '–'}</Td>
                      <Td className="text-xs text-espresso/70" title={e.device || ''}>
                        {deviceLabel(e.device)}
                      </Td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Customer">
            <div className="flex items-center gap-3">
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-champagne/25 font-serif text-xl">{(c.name || c.email || '?')[0]?.toUpperCase()}</span>
              <div className="min-w-0">
                <p className="truncate font-medium">{c.name || 'No name'}</p>
                {c.id && (
                  <Link to={`/admin/customers/${encodeURIComponent(c.id)}`} className="text-xs text-espresso/60 underline underline-offset-4 hover:text-espresso">
                    View customer
                  </Link>
                )}
              </div>
            </div>
            <ul className="mt-5 space-y-2.5 text-sm">
              {c.email && (
                <li className="flex items-center gap-2.5">
                  <Mail size={14} className="shrink-0 text-espresso/50" aria-hidden />
                  <a href={`mailto:${c.email}`} className="truncate hover:underline">
                    {c.email}
                  </a>
                </li>
              )}
              {c.phone && (
                <li className="flex items-center gap-2.5">
                  <Phone size={14} className="shrink-0 text-espresso/50" aria-hidden />
                  <a href={`tel:+91${String(c.phone).replace(/\D/g, '').slice(-10)}`} className="hover:underline">
                    +91 {c.phone}
                  </a>
                </li>
              )}
              {!c.email && !c.phone && (
                <li className="flex items-center gap-2.5 text-espresso/55">
                  <User size={14} aria-hidden /> No contact details
                </li>
              )}
            </ul>
          </Card>

          <Card title="Payments" bodyClass={payments.length ? 'divide-y divide-espresso/[0.07]' : 'p-5 sm:p-6'}>
            {payments.length === 0 ? (
              <p className="text-sm text-espresso/55">No payment attempts recorded.</p>
            ) : (
              payments.map((pay, i) => (
                <div key={pay.id || i} className="px-5 py-4 text-sm sm:px-6">
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-medium tabular-nums">{rupees(pay.amount ?? o.total)}</span>
                    <StatusBadge status={String(pay.status || '').toLowerCase() === 'success' ? 'paid' : String(pay.status || '').toLowerCase()} />
                  </div>
                  <p className="mt-1 text-xs text-espresso/55">
                    {[pay.method || pay.payment_method || pay.payment_group, dateTime(pay.created_at || pay.at || pay.paid_at)].filter(Boolean).join(' · ')}
                  </p>
                  {(pay.cf_payment_id || pay.reference || pay.provider_id) && <p className="mt-1 font-mono text-[0.6875rem] text-espresso/45"><Wrappable text={pay.cf_payment_id || pay.reference || pay.provider_id} /></p>}
                  {pay.error && <p className="mt-1 text-xs">{pay.error}</p>}
                </div>
              ))
            )}
          </Card>

          {o.payment_error && (
            <Card title="Payment error">
              <p className="text-sm text-espresso/75">{o.payment_error}</p>
            </Card>
          )}
        </div>
      </div>

      <AddDownloads item={adding} onClose={() => setAdding(null)} onDone={(n) => action(adding, 'add-downloads', { extra: n })} />
    </>
  )
}
