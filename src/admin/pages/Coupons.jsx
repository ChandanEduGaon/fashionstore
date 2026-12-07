import { useState } from 'react'
import { Pencil, Plus, TicketPercent, Trash2 } from 'lucide-react'
import { admin, dateShort, rupees, unwrap } from '../api'
import { AffixInput, Badge, Button, Card, Empty, ErrorNote, Field, IconButton, Input, PageHeader, Sheet, SkeletonRows, StatusBadge, Table, Td, Th, Toggle, cx, useFeedback, useLoad } from '../ui'

const used = (c) => c.used ?? c.times_used ?? c.usage_count ?? c.uses ?? 0

function couponState(c) {
  const now = Date.now()
  if (!c.active) return 'inactive'
  if (c.expires_at && new Date(c.expires_at).getTime() < now) return 'expired'
  if (c.starts_at && new Date(c.starts_at).getTime() > now) return 'scheduled'
  if (c.usage_limit && used(c) >= c.usage_limit) return 'expired'
  return 'active'
}

const offText = (c) =>
  c.discount_type === 'flat' ? `${rupees(c.discount_value)} off` : `${c.discount_value}% off${c.max_discount ? `, up to ${rupees(c.max_discount)}` : ''}`

const dateInput = (v) => (v ? new Date(v).toISOString().slice(0, 10) : '')
const EMPTY = { code: '', description: '', discount_type: 'percent', discount_value: '', max_discount: '', min_order: '', starts_at: '', expires_at: '', usage_limit: '', per_customer_limit: '1', active: true }

function toForm(c) {
  if (!c) return EMPTY
  const s = (v) => (v == null ? '' : String(v))
  return {
    code: c.code || '',
    description: c.description || '',
    discount_type: c.discount_type || 'percent',
    discount_value: s(c.discount_value),
    max_discount: s(c.max_discount),
    min_order: s(c.min_order),
    starts_at: dateInput(c.starts_at),
    expires_at: dateInput(c.expires_at),
    usage_limit: s(c.usage_limit),
    per_customer_limit: s(c.per_customer_limit),
    active: c.active !== false,
  }
}

const n = (v) => (v === '' ? null : Number(v))
function toBody(f) {
  return {
    code: f.code.trim().toUpperCase(),
    description: f.description.trim() || null,
    discount_type: f.discount_type,
    discount_value: n(f.discount_value),
    max_discount: f.discount_type === 'percent' ? n(f.max_discount) : null,
    min_order: n(f.min_order),
    starts_at: f.starts_at ? new Date(`${f.starts_at}T00:00:00`).toISOString() : null,
    expires_at: f.expires_at ? new Date(`${f.expires_at}T23:59:59`).toISOString() : null,
    usage_limit: n(f.usage_limit),
    per_customer_limit: n(f.per_customer_limit),
    active: f.active,
  }
}

function CouponSheet({ coupon, open, onClose, onSaved }) {
  const [form, setForm] = useState(() => toForm(coupon))
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }))
  const digits = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value.replace(/[^\d.]/g, '') }))

  async function save() {
    const body = toBody(form)
    if (!body.code) return setError(new Error('Enter a coupon code.'))
    if (!(body.discount_value > 0)) return setError(new Error('Enter the discount.'))
    if (body.discount_type === 'percent' && body.discount_value > 100) return setError(new Error('A percentage discount can be at most 100.'))
    setBusy(true)
    setError(null)
    try {
      const r = coupon ? await admin(`/coupons/${coupon.id}`, { method: 'PATCH', body }) : await admin('/coupons', { method: 'POST', body })
      onSaved(unwrap(r), !coupon)
    } catch (err) {
      setError(err)
      setBusy(false)
    }
  }

  const preview = form.discount_value ? offText({ ...toBody(form) }) : null

  return (
    <Sheet
      open={open}
      onClose={onClose}
      title={coupon ? `Edit ${coupon.code}` : 'New coupon'}
      description={coupon ? `Used ${used(coupon)} times so far` : 'Customers type the code at checkout.'}
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" loading={busy} onClick={save}>
            {coupon ? 'Save coupon' : 'Create coupon'}
          </Button>
        </>
      }
    >
      <div className="space-y-6">
        {preview && (
          <div className="flex items-center gap-4 rounded-xl bg-espresso p-5 text-ivory">
            <TicketPercent size={22} strokeWidth={1.4} className="shrink-0 text-champagne" aria-hidden />
            <div className="min-w-0">
              <p className="font-mono text-lg tracking-[0.15em]">{form.code.toUpperCase() || 'CODE'}</p>
              <p className="text-xs text-ivory/70">
                {preview}
                {form.min_order ? ` on orders over ${rupees(form.min_order)}` : ''}
              </p>
            </div>
          </div>
        )}
        <Field label="Code" htmlFor="c-code" hint="Letters and numbers, e.g. WELCOME10">
          <Input id="c-code" value={form.code} onChange={(e) => setForm((f) => ({ ...f, code: e.target.value.toUpperCase().replace(/\s/g, '') }))} className="font-mono tracking-wider uppercase" autoFocus={!coupon} />
        </Field>
        <Field label="Description" htmlFor="c-desc" optional hint="Shown to the customer when the code is applied">
          <Input id="c-desc" value={form.description} onChange={set('description')} placeholder="10% off your first order" />
        </Field>

        <fieldset>
          <legend className="mb-1.5 text-xs font-medium text-espresso/80">Discount</legend>
          <div className="grid grid-cols-2 gap-1 rounded-lg bg-espresso/[0.05] p-1">
            {[
              ['percent', 'Percentage'],
              ['flat', 'Fixed amount'],
            ].map(([v, label]) => (
              <button key={v} type="button" aria-pressed={form.discount_type === v} onClick={() => setForm((f) => ({ ...f, discount_type: v }))} className={cx('h-9 rounded-md text-sm transition-colors', form.discount_type === v ? 'bg-ivory font-medium shadow-sm' : 'text-espresso/60 hover:text-espresso')}>
                {label}
              </button>
            ))}
          </div>
          <div className="mt-3 grid grid-cols-2 gap-3">
            <AffixInput aria-label="Discount value" inputMode="decimal" value={form.discount_value} onChange={digits('discount_value')} prefix={form.discount_type === 'flat' ? '₹' : null} suffix={form.discount_type === 'percent' ? '%' : null} placeholder={form.discount_type === 'percent' ? '10' : '100'} />
            {form.discount_type === 'percent' && <AffixInput aria-label="Maximum discount" inputMode="decimal" value={form.max_discount} onChange={digits('max_discount')} prefix="₹" placeholder="No cap" suffix="max" />}
          </div>
        </fieldset>

        <Field label="Minimum order" htmlFor="c-min" optional>
          <AffixInput id="c-min" inputMode="decimal" value={form.min_order} onChange={digits('min_order')} prefix="₹" placeholder="No minimum" />
        </Field>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Starts" htmlFor="c-start" optional>
            <Input id="c-start" type="date" value={form.starts_at} onChange={set('starts_at')} />
          </Field>
          <Field label="Ends" htmlFor="c-end" optional>
            <Input id="c-end" type="date" value={form.expires_at} min={form.starts_at || undefined} onChange={set('expires_at')} />
          </Field>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Total uses" htmlFor="c-limit" optional>
            <AffixInput id="c-limit" inputMode="numeric" value={form.usage_limit} onChange={digits('usage_limit')} placeholder="Unlimited" />
          </Field>
          <Field label="Uses per customer" htmlFor="c-per" optional>
            <AffixInput id="c-per" inputMode="numeric" value={form.per_customer_limit} onChange={digits('per_customer_limit')} placeholder="Unlimited" />
          </Field>
        </div>

        <div className="border-t border-espresso/[0.07] pt-5">
          <Toggle checked={form.active} onChange={(v) => setForm((f) => ({ ...f, active: v }))} label="Active" description="Turn off to stop the code working without deleting it" />
        </div>
        <ErrorNote error={error} />
      </div>
    </Sheet>
  )
}

export default function Coupons() {
  const { toast, confirm } = useFeedback()
  const { data, error, loading, reload, setData } = useLoad((signal) => admin('/coupons', { signal }).then(unwrap), [])
  const [editing, setEditing] = useState(null) // coupon | 'new' | null
  const [busy, setBusy] = useState(null)
  const rows = data || []

  function saved(c, created) {
    setEditing(null)
    if (c?.id) setData((list) => (created ? [c, ...(list || [])] : (list || []).map((x) => (x.id === c.id ? c : x))))
    else reload()
    toast(created ? 'Coupon created' : 'Coupon saved')
  }

  async function toggle(c) {
    setBusy(c.id)
    try {
      const r = unwrap(await admin(`/coupons/${c.id}`, { method: 'PATCH', body: { active: !c.active } }))
      setData((list) => list.map((x) => (x.id === c.id ? (r?.id ? r : { ...x, active: !c.active }) : x)))
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setBusy(null)
    }
  }

  async function remove(c) {
    const ok = await confirm({
      title: `Delete ${c.code}?`,
      message: used(c) ? 'It has been used on orders, so it will be switched off instead of deleted.' : 'The code stops working straight away. This can’t be undone.',
      confirmLabel: used(c) ? 'Switch off' : 'Delete coupon',
    })
    if (!ok) return
    setBusy(c.id)
    try {
      const r = unwrap(await admin(`/coupons/${c.id}`, { method: 'DELETE' }))
      if (r?.id && r.active === false) {
        setData((list) => list.map((x) => (x.id === c.id ? r : x)))
        toast('It was used on orders, so it was switched off instead')
      } else {
        setData((list) => list.filter((x) => x.id !== c.id))
        toast('Coupon deleted')
      }
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setBusy(null)
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Marketing"
        title="Coupons"
        description="Discount codes customers can enter at checkout."
        actions={
          <Button variant="primary" icon={Plus} onClick={() => setEditing('new')}>
            New coupon
          </Button>
        }
      />
      <ErrorNote error={error} onRetry={reload} />
      <Card bodyClass="" className="mt-2">
        {!loading && rows.length === 0 ? (
          <Empty icon={TicketPercent} title="No coupons yet" message="Create a code like WELCOME10 to reward new customers." action={<Button variant="primary" icon={Plus} onClick={() => setEditing('new')}>New coupon</Button>} />
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Code</Th>
                <Th>Discount</Th>
                <Th>Used</Th>
                <Th>Valid</Th>
                <Th>Status</Th>
                <Th className="text-right">
                  <span className="sr-only">Actions</span>
                </Th>
              </tr>
            </thead>
            {loading && !data ? (
              <SkeletonRows cols={6} />
            ) : (
              <tbody>
                {rows.map((c) => (
                  <tr key={c.id} className={cx('transition-colors hover:bg-espresso/[0.025]', busy === c.id && 'opacity-50')}>
                    <Td>
                      <button type="button" onClick={() => setEditing(c)} className="text-left">
                        <span className="inline-block rounded-md border border-dashed border-espresso/30 px-2.5 py-1 font-mono text-[0.8125rem] font-medium tracking-wider">{c.code}</span>
                        {c.description && <p className="mt-1 max-w-[16rem] truncate text-xs text-espresso/50">{c.description}</p>}
                      </button>
                    </Td>
                    <Td>
                      <p>{offText(c)}</p>
                      {c.min_order ? <p className="text-xs text-espresso/50">Min. order {rupees(c.min_order)}</p> : null}
                    </Td>
                    <Td className="tabular-nums">
                      {used(c)}
                      <span className="text-espresso/45"> / {c.usage_limit ?? '∞'}</span>
                      {c.per_customer_limit ? <p className="text-xs text-espresso/50">{c.per_customer_limit} per customer</p> : null}
                    </Td>
                    <Td className="text-xs whitespace-nowrap text-espresso/70">
                      {c.starts_at || c.expires_at ? (
                        <>
                          {c.starts_at ? dateShort(c.starts_at) : 'Now'} → {c.expires_at ? dateShort(c.expires_at) : 'no end'}
                        </>
                      ) : (
                        <Badge tone="muted">Always</Badge>
                      )}
                    </Td>
                    <Td>
                      <div className="flex items-center gap-3">
                        <button type="button" role="switch" aria-checked={Boolean(c.active)} aria-label={`${c.code} active`} onClick={() => toggle(c)} disabled={busy === c.id} className={cx('relative h-5 w-9 shrink-0 rounded-full transition-colors', c.active ? 'bg-espresso' : 'bg-espresso/15')}>
                          <span className={cx('absolute top-0.5 left-0.5 h-4 w-4 rounded-full bg-ivory shadow transition-transform', c.active && 'translate-x-4')} />
                        </button>
                        <StatusBadge status={couponState(c)} />
                      </div>
                    </Td>
                    <Td className="text-right whitespace-nowrap">
                      <IconButton icon={Pencil} label={`Edit ${c.code}`} onClick={() => setEditing(c)} />
                      <IconButton icon={Trash2} label={`Delete ${c.code}`} onClick={() => remove(c)} disabled={busy === c.id} />
                    </Td>
                  </tr>
                ))}
              </tbody>
            )}
          </Table>
        )}
      </Card>
      {editing && <CouponSheet key={editing === 'new' ? 'new' : editing.id} coupon={editing === 'new' ? null : editing} open onClose={() => setEditing(null)} onSaved={saved} />}
    </>
  )
}
