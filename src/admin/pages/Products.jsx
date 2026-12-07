import { useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { FileText, ImageOff, Package, Plus, Star } from 'lucide-react'
import { admin, bytes, count, rupees, unwrap } from '../api'
import { productFiles, productImage } from '../model'
import { AffixInput, Button, Card, Empty, ErrorNote, Field, Input, Modal, PageHeader, SearchInput, Select, SkeletonRows, StatusBadge, Table, Tabs, Td, Th, useFeedback, useLoad } from '../ui'

const SORTS = {
  updated: ['Recently updated', (a, b) => new Date(b.updated_at || b.created_at || 0) - new Date(a.updated_at || a.created_at || 0)],
  revenue: ['Revenue', (a, b) => (b.revenue ?? 0) - (a.revenue ?? 0)],
  sold: ['Most sold', (a, b) => (b.sold ?? 0) - (a.sold ?? 0)],
  name: ['Name A–Z', (a, b) => String(a.name).localeCompare(String(b.name))],
  price: ['Price', (a, b) => (a.price ?? 0) - (b.price ?? 0)],
}

function NewProduct({ open, onClose }) {
  const navigate = useNavigate()
  const { toast } = useFeedback()
  const [form, setForm] = useState({ name: '', price: '' })
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(null)

  async function create(e) {
    e?.preventDefault()
    const price = Number(form.price)
    if (!form.name.trim()) return setError(new Error('Give the product a name.'))
    if (!(price >= 0) || form.price === '') return setError(new Error('Enter a price in rupees.'))
    setBusy(true)
    setError(null)
    try {
      const p = unwrap(await admin('/products', { method: 'POST', body: { name: form.name.trim(), price } }))
      toast('Draft created. Add a cover and files, then publish.')
      navigate(`/admin/products/${p.id}`)
    } catch (err) {
      setError(err)
      setBusy(false)
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="New product"
      description="It starts as a draft. You’ll add images, files and details next."
      footer={
        <>
          <Button variant="ghost" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" loading={busy} onClick={create}>
            Create draft
          </Button>
        </>
      }
    >
      <form onSubmit={create} className="space-y-4">
        <Field label="Name" htmlFor="np-name">
          <Input id="np-name" value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="e.g. The Beginner’s Guide to Investing" autoFocus />
        </Field>
        <Field label="Price" htmlFor="np-price">
          <AffixInput id="np-price" prefix="₹" inputMode="decimal" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value.replace(/[^\d.]/g, '') }))} placeholder="499" />
        </Field>
        <ErrorNote error={error} />
        <button type="submit" hidden />
      </form>
    </Modal>
  )
}

export default function Products() {
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const status = params.get('status') || 'all'
  const [q, setQ] = useState('')
  const [sort, setSort] = useState('updated')
  const { data, error, loading, reload } = useLoad((signal) => admin('/products', { signal }).then(unwrap), [])
  const all = data || []

  const counts = useMemo(() => {
    const c = { all: all.length, published: 0, draft: 0, archived: 0 }
    for (const p of all) c[p.status] = (c[p.status] || 0) + 1
    return c
  }, [all])

  const rows = useMemo(() => {
    const needle = q.toLowerCase()
    return all
      .filter((p) => status === 'all' || p.status === status)
      .filter((p) => !needle || [p.name, p.category, p.brand, p.slug, ...(p.tags || [])].some((v) => String(v || '').toLowerCase().includes(needle)))
      .sort(SORTS[sort][1])
  }, [all, status, q, sort])

  const set = (k, v) => {
    const next = new URLSearchParams(params)
    if (v && v !== 'all') next.set(k, v)
    else next.delete(k)
    setParams(next, { replace: true })
  }

  return (
    <>
      <PageHeader
        eyebrow="Catalogue"
        title="Products"
        description="Ebooks, guides, templates and everything else you sell."
        actions={
          <Button variant="primary" icon={Plus} onClick={() => set('new', '1')}>
            New product
          </Button>
        }
      />
      <ErrorNote error={error} onRetry={reload} />

      <Card bodyClass="" className="mt-2">
        <div className="flex flex-col gap-3 border-b border-espresso/[0.07] p-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between">
          <Tabs
            value={status}
            onChange={(v) => set('status', v)}
            options={[
              { value: 'all', label: 'All', count: counts.all },
              { value: 'published', label: 'Published', count: counts.published },
              { value: 'draft', label: 'Drafts', count: counts.draft },
              { value: 'archived', label: 'Archived', count: counts.archived },
            ]}
          />
          <div className="flex gap-2">
            <SearchInput value={q} onChange={setQ} placeholder="Search products" delay={150} className="w-full lg:w-64" />
            <Select value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort" className="w-44">
              {Object.entries(SORTS).map(([k, [label]]) => (
                <option key={k} value={k}>
                  {label}
                </option>
              ))}
            </Select>
          </div>
        </div>

        {!loading && rows.length === 0 ? (
          all.length === 0 ? (
            <Empty icon={Package} title="No products yet" message="Create your first product, upload its files and publish it to the store." action={<Button variant="primary" icon={Plus} onClick={() => set('new', '1')}>New product</Button>} />
          ) : (
            <Empty icon={Package} title="Nothing matches" message="Try another search or status." />
          )
        ) : (
          <Table>
            <thead>
              <tr>
                <Th>Product</Th>
                <Th>Status</Th>
                <Th>Files</Th>
                <Th className="text-right">Price</Th>
                <Th className="text-right">Sold</Th>
                <Th className="text-right">Revenue</Th>
              </tr>
            </thead>
            {loading && !data ? (
              <SkeletonRows cols={6} />
            ) : (
              <tbody>
                {rows.map((p) => {
                  const files = productFiles(p)
                  const size = files.reduce((n, f) => n + (Number(f.size) || 0), 0)
                  const img = productImage(p)
                  return (
                    <tr key={p.id} onClick={() => navigate(`/admin/products/${p.id}`)} className="cursor-pointer transition-colors hover:bg-espresso/[0.025]">
                      <Td>
                        <div className="flex items-center gap-3.5">
                          <span className="flex h-14 w-11 shrink-0 items-center justify-center overflow-hidden rounded-md bg-espresso/[0.06] text-espresso/30">
                            {img ? <img src={img} alt="" className="h-full w-full object-cover" loading="lazy" /> : <ImageOff size={15} aria-hidden />}
                          </span>
                          <div className="min-w-0">
                            <p className="flex items-center gap-1.5 font-medium">
                              <span className="max-w-[22rem] truncate">{p.name}</span>
                              {p.featured && <Star size={12} className="shrink-0 fill-champagne text-champagne" aria-label="Featured" />}
                            </p>
                            <p className="mt-0.5 truncate text-xs text-espresso/50">{[p.category, p.brand].filter(Boolean).join(' · ') || 'No category'}</p>
                          </div>
                        </div>
                      </Td>
                      <Td>
                        <StatusBadge status={p.status} />
                      </Td>
                      <Td>
                        {files.length ? (
                          <span className="inline-flex items-center gap-1.5 text-xs text-espresso/70">
                            <FileText size={13} aria-hidden /> {files.length} · {bytes(size)}
                          </span>
                        ) : (
                          <span className="text-xs font-medium text-espresso">No files</span>
                        )}
                      </Td>
                      <Td className="text-right tabular-nums">
                        {rupees(p.price)}
                        {p.original_price > p.price && <p className="text-xs text-espresso/40 line-through">{rupees(p.original_price)}</p>}
                      </Td>
                      <Td className="text-right tabular-nums">{count(p.sold ?? 0)}</Td>
                      <Td className="text-right font-medium tabular-nums">{rupees(p.revenue ?? 0)}</Td>
                    </tr>
                  )
                })}
              </tbody>
            )}
          </Table>
        )}
      </Card>

      <NewProduct open={params.get('new') === '1'} onClose={() => set('new', null)} />
    </>
  )
}
