import { useEffect, useMemo, useRef, useState } from 'react'
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import {
  Archive, ArrowLeft, ArrowLeftRight, Copy, Download, Eye, FileText, ImagePlus, Plus, Rocket, Star, Trash2, UploadCloud, Undo2, X,
} from 'lucide-react'
import { admin, bytes, count, dateShort, fileDownloadUrl, rupees, unwrap, upload } from '../api'
import { productFiles, productImages } from '../model'
import { fetchCategories } from '../../lib/api'
import {
  AffixInput, Badge, Button, Card, ErrorNote, Field, IconButton, Input, PageHeader, Spinner, StatusBadge, Textarea, Toggle, cx, useFeedback, useLoad,
} from '../ui'

/* Editable fields and how they map to the API. */
const toForm = (p) => ({
  name: p.name || '',
  slug: p.slug || '',
  brand: p.brand || '',
  category: p.category || '',
  short_description: p.short_description || '',
  description: p.description || '',
  price: p.price ?? '',
  original_price: p.original_price ?? '',
  tags: Array.isArray(p.tags) ? p.tags : [],
  specs: Object.entries(p.specifications && typeof p.specifications === 'object' ? p.specifications : {}).map(([k, v]) => ({ k, v: String(v ?? '') })),
  download_limit: p.download_limit ?? '',
  access_days: p.access_days ?? '',
  watermark_pdf: Boolean(p.watermark_pdf),
  featured: Boolean(p.featured),
  sort_order: p.sort_order ?? '',
})

const num = (v) => (v === '' || v == null ? null : Number(v))

function toBody(f) {
  const specs = {}
  for (const { k, v } of f.specs) if (k.trim()) specs[k.trim()] = v.trim()
  return {
    name: f.name.trim(),
    slug: f.slug.trim() || undefined,
    brand: f.brand.trim() || null,
    category: f.category.trim() || null,
    short_description: f.short_description.trim() || null,
    description: f.description.trim() || null,
    price: num(f.price),
    original_price: num(f.original_price),
    tags: f.tags,
    specifications: specs,
    download_limit: num(f.download_limit),
    access_days: num(f.access_days),
    watermark_pdf: f.watermark_pdf,
    featured: f.featured,
    sort_order: num(f.sort_order) ?? undefined,
  }
}

/** Only the fields that changed. */
function diff(a, b) {
  const out = {}
  for (const k of Object.keys(b)) if (JSON.stringify(a[k]) !== JSON.stringify(b[k])) out[k] = b[k]
  return out
}

/* ------------------------------------------------------------------ pieces */

function TagInput({ value, onChange }) {
  const [text, setText] = useState('')
  // Add every comma-separated part of raw as its own tag, skipping blanks and repeats.
  const addAll = (raw) => {
    const next = [...value]
    for (const part of raw.split(',')) {
      const t = part.trim()
      if (t && !next.includes(t)) next.push(t)
    }
    if (next.length !== value.length) onChange(next)
  }
  const add = (raw) => {
    addAll(raw)
    setText('')
  }
  // Typing or pasting "a, b, c": everything before the last comma becomes tags; the rest stays to keep typing.
  const type = (v) => {
    const i = v.lastIndexOf(',')
    if (i === -1) return setText(v)
    addAll(v.slice(0, i))
    setText(v.slice(i + 1).trimStart())
  }
  return (
    <div className="flex min-h-10 flex-wrap items-center gap-1.5 rounded-lg border border-espresso/15 bg-ivory px-2 py-1.5 focus-within:border-espresso/60">
      {value.map((t) => (
        <span key={t} className="inline-flex items-center gap-1 rounded-full bg-champagne/20 py-0.5 pr-1 pl-2.5 text-xs">
          {t}
          <button type="button" onClick={() => onChange(value.filter((x) => x !== t))} aria-label={`Remove tag ${t}`} className="rounded-full p-0.5 hover:bg-espresso/10">
            <X size={11} />
          </button>
        </span>
      ))}
      <input
        value={text}
        onChange={(e) => type(e.target.value)}
        onPaste={(e) => {
          const pasted = e.clipboardData.getData('text')
          if (!/[,\n]/.test(pasted)) return
          // A pasted list becomes tags whole, the last part included. Newlines count as commas.
          e.preventDefault()
          add(text + pasted.replace(/\r?\n/g, ','))
        }}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault()
            add(text)
          } else if (e.key === 'Backspace' && !text && value.length) onChange(value.slice(0, -1))
        }}
        onBlur={() => text && add(text)}
        placeholder={value.length ? '' : 'Type a tag and press Enter'}
        aria-label="Add tag"
        className="h-7 min-w-24 flex-1 bg-transparent px-1 text-sm placeholder:text-espresso/35 focus:outline-none"
      />
    </div>
  )
}

function SpecsEditor({ rows, onChange }) {
  const set = (i, key, v) => onChange(rows.map((r, j) => (j === i ? { ...r, [key]: v } : r)))
  return (
    <div className="space-y-2">
      {rows.length === 0 && <p className="text-sm text-espresso/55">Add facts buyers look for, such as Pages, Language or Level.</p>}
      {rows.map((r, i) => (
        <div key={i} className="flex gap-2">
          <Input value={r.k} onChange={(e) => set(i, 'k', e.target.value)} placeholder="Name, e.g. Pages" aria-label="Specification name" className="w-2/5" />
          <Input value={r.v} onChange={(e) => set(i, 'v', e.target.value)} placeholder="Value, e.g. 120" aria-label="Specification value" />
          <IconButton icon={X} label="Remove" onClick={() => onChange(rows.filter((_, j) => j !== i))} className="mt-1" />
        </div>
      ))}
      <Button size="sm" variant="ghost" icon={Plus} onClick={() => onChange([...rows, { k: '', v: '' }])}>
        Add specification
      </Button>
    </div>
  )
}

function DropZone({ accept, multiple, onFiles, icon: Icon, title, hint, compact }) {
  const [over, setOver] = useState(false)
  const ref = useRef(null)
  return (
    <div
      onDragOver={(e) => {
        e.preventDefault()
        setOver(true)
      }}
      onDragLeave={() => setOver(false)}
      onDrop={(e) => {
        e.preventDefault()
        setOver(false)
        if (e.dataTransfer.files?.length) onFiles([...e.dataTransfer.files])
      }}
      onClick={() => ref.current?.click()}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && ref.current?.click()}
      className={cx(
        'flex cursor-pointer flex-col items-center justify-center rounded-xl border border-dashed text-center transition-colors',
        compact ? 'px-4 py-6' : 'px-6 py-10',
        over ? 'border-espresso bg-champagne/15' : 'border-espresso/20 hover:border-espresso/45 hover:bg-espresso/[0.02]',
      )}
    >
      <span className="flex h-10 w-10 items-center justify-center rounded-full bg-champagne/20">
        <Icon size={18} strokeWidth={1.5} aria-hidden />
      </span>
      <p className="mt-3 text-sm font-medium">{title}</p>
      <p className="mt-1 text-xs text-espresso/55">{hint}</p>
      <input
        ref={ref}
        type="file"
        accept={accept}
        multiple={multiple}
        hidden
        onChange={(e) => {
          if (e.target.files?.length) onFiles([...e.target.files])
          e.target.value = ''
        }}
      />
    </div>
  )
}

function ProgressBar({ value }) {
  return (
    <div className="h-1.5 overflow-hidden rounded-full bg-espresso/[0.08]">
      <motion.div className="h-full rounded-full bg-espresso" initial={false} animate={{ width: `${Math.round(value * 100)}%` }} transition={{ duration: 0.2 }} />
    </div>
  )
}

/* ------------------------------------------------------------------ page */

const tooBig = (kind, size) => (kind === 'image' ? (size > 15 * 1024 ** 2 ? 'Images can be up to 15 MB' : null) : size > 2 * 1024 ** 3 ? 'Files can be up to 2 GB' : null)

let seq = 0
const newKey = (prefix) => `${prefix}-${++seq}`

/** A queued image as a File: picked ones as they are, ones carried over from a copy fetched from their URL. */
async function imageFile(img) {
  if (img.file) return img.file
  const r = await fetch(img.url)
  if (!r.ok) throw new Error(`Couldn’t copy ${img.name || 'the image'}`)
  const blob = await r.blob()
  return new File([blob], img.name || 'image', { type: blob.type })
}

/**
 * /admin/products/new: a product that exists only in this page until it is saved
 * (?from=<id> starts it as a copy of that product: nothing is written until Save).
 * /admin/products/:id: edit a saved product.
 */
export default function ProductPage() {
  const { id } = useParams()
  const [params] = useSearchParams()
  const from = id ? null : params.get('from')
  // A fresh page per product, so nothing typed on one carries into the next.
  return <ProductEditor key={id ? `edit:${id}` : `new:${from || ''}`} id={id} from={from} />
}

function ProductEditor({ id, from }) {
  const isNew = !id
  const navigate = useNavigate()
  const { toast, confirm } = useFeedback()
  const { data, error, loading, setData, reload } = useLoad(
    (signal) => (id || from ? admin(`/products/${encodeURIComponent(id || from)}`, { signal }).then(unwrap) : Promise.resolve(null)),
    [id, from],
  )
  const cats = useLoad(() => fetchCategories().catch(() => []), [])

  const [form, setForm] = useState(null)
  const [saving, setSaving] = useState(false)
  const [busy, setBusy] = useState(null) // 'status' | 'delete' | 'draft' | 'publish' | 'images' | image name | file id
  const [uploads, setUploads] = useState([]) // { key, name, size, progress, error, kind }
  // New products only: images and files held in the page until Save.
  const [draftImgs, setDraftImgs] = useState([]) // { key, name, url, alt, file? }
  const [draftFiles, setDraftFiles] = useState([]) // { key, name, size, file }
  const [progress, setProgress] = useState({}) // key → 0..1, or an error message
  const objectUrls = useRef(new Set())
  useEffect(() => {
    const urls = objectUrls.current
    return () => urls.forEach((u) => URL.revokeObjectURL(u))
  }, [])

  const master = isNew ? data : null
  const newReady = isNew && !loading && !error
  const base = useMemo(() => (isNew ? (newReady ? toForm(data ? { ...data, slug: '' } : {}) : null) : data ? toForm(data) : null), [isNew, newReady, data])

  // Keep the form in step with the server copy. An upload, reorder or delete returns the
  // whole product: take its values, but keep what has been typed and not saved yet.
  const prevBase = useRef(null)
  const replaceNext = useRef(false)
  useEffect(() => {
    if (!base) return
    const old = prevBase.current
    prevBase.current = base
    if (!old || replaceNext.current) {
      replaceNext.current = false
      setForm(base)
      if (!old && isNew && data) setDraftImgs(productImages(data).map((img) => ({ key: newKey('img'), name: img.name, url: img.url, alt: img.alt })))
      return
    }
    setForm((f) => {
      if (!f) return base
      const next = { ...base }
      for (const k of Object.keys(base)) if (JSON.stringify(f[k]) !== JSON.stringify(old[k])) next[k] = f[k]
      return next
    })
  }, [base, isNew, data])

  const changes = useMemo(() => (form && base ? diff(toBody(base), toBody(form)) : {}), [form, base])
  const dirty = Object.keys(changes).length > 0
  const uploading = uploads.some((u) => !u.error)
  const unsaved = isNew ? dirty || draftFiles.length > 0 || draftImgs.some((i) => i.file) : dirty || uploading

  // Warn before leaving with unsaved changes or an upload running.
  useEffect(() => {
    if (!unsaved) return
    const h = (e) => {
      e.preventDefault()
      e.returnValue = ''
    }
    window.addEventListener('beforeunload', h)
    return () => window.removeEventListener('beforeunload', h)
  }, [unsaved])

  if (loading && !data) return <Spinner />
  if (error && !data)
    return (
      <div className="space-y-4">
        <Link to="/admin/products" className="inline-flex items-center gap-2 text-sm text-espresso/60 hover:text-espresso">
          <ArrowLeft size={14} /> Products
        </Link>
        <ErrorNote error={error} onRetry={reload} />
      </div>
    )
  if (!form) return <Spinner />

  const p = isNew ? { status: 'draft', images: [], files: [] } : data
  const images = productImages(p)
  const files = productFiles(p)
  const shownImages = isNew ? draftImgs : images.map((img) => ({ ...img, key: img.name }))
  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e?.target ? e.target.value : e }))
  const apply = (r) => {
    const next = unwrap(r)
    if (next && typeof next === 'object' && next.id) setData(next)
  }
  const creating = busy === 'draft' || busy === 'publish'

  function duplicate() {
    if (dirty) return toast('Save or discard your changes first, then duplicate.', 'error')
    navigate(`/admin/products/new?from=${encodeURIComponent(p.id)}`)
  }

  async function save() {
    if (!form.name.trim()) return toast('The product needs a name.', 'error')
    if (form.price === '' || Number(form.price) < 0) return toast('Enter a valid price.', 'error')
    setSaving(true)
    try {
      replaceNext.current = true
      apply(await admin(`/products/${p.id}`, { method: 'PATCH', body: changes }))
      toast('Changes saved')
    } catch (err) {
      replaceNext.current = false
      toast(err.message, 'error')
    } finally {
      setSaving(false)
    }
  }

  async function setStatus(status) {
    if (status === 'published' && !files.length) return toast('Upload at least one file before publishing.', 'error')
    setBusy('status')
    try {
      replaceNext.current = true
      apply(await admin(`/products/${p.id}`, { method: 'PATCH', body: { ...changes, status } }))
      toast(status === 'published' ? 'Published. It’s live in the store.' : status === 'archived' ? 'Archived. Buyers keep their access.' : 'Moved back to drafts')
    } catch (err) {
      replaceNext.current = false
      toast(err.message, 'error')
    } finally {
      setBusy(null)
    }
  }

  /* New product: create it, then add details, images and files, then publish if asked. */
  async function create(publish) {
    if (!form.name.trim()) return toast('The product needs a name.', 'error')
    if (form.price === '' || Number(form.price) < 0) return toast('Enter a valid price.', 'error')
    if (publish && !draftFiles.length) return toast('Add at least one file before publishing.', 'error')
    setBusy(publish ? 'publish' : 'draft')
    setProgress({})
    let pid
    try {
      pid = unwrap(await admin('/products', { method: 'POST', body: { name: form.name.trim(), price: Number(form.price) } })).id
    } catch (err) {
      setBusy(null)
      return toast(err.message, 'error')
    }
    const problems = []
    const mark = (k, v) => setProgress((m) => ({ ...m, [k]: v }))
    try {
      await admin(`/products/${pid}`, { method: 'PATCH', body: toBody(form) })
    } catch (err) {
      problems.push(`the details weren’t saved (${err.message})`)
    }
    for (const img of draftImgs) {
      try {
        await upload(`/products/${pid}/images`, await imageFile(img), { onProgress: (v) => mark(img.key, v) })
        mark(img.key, 1)
      } catch (err) {
        mark(img.key, err.message)
        problems.push(`${img.name || 'an image'} wasn’t added`)
      }
    }
    for (const f of draftFiles) {
      try {
        await upload(`/products/${pid}/files`, f.file, { fileNameHeader: true, onProgress: (v) => mark(f.key, v) })
        mark(f.key, 1)
      } catch (err) {
        mark(f.key, err.message)
        problems.push(`${f.name} wasn’t uploaded`)
      }
    }
    let published = false
    if (publish && !problems.length) {
      try {
        await admin(`/products/${pid}`, { method: 'PATCH', body: { status: 'published' } })
        published = true
      } catch (err) {
        problems.push(`it wasn’t published (${err.message})`)
      }
    }
    if (problems.length) toast(`Saved as a draft, but ${problems.join('; ')}. You can fix it here.`, 'error')
    else toast(published ? 'Published. It’s live in the store.' : 'Draft saved. Publish it when it’s ready.')
    navigate(`/admin/products/${encodeURIComponent(pid)}`, { replace: true })
  }

  async function remove() {
    const ok = await confirm({
      title: 'Delete this product?',
      message: p.sold ? 'People have bought it, so it will be archived instead: it leaves the store, and buyers keep their downloads.' : 'The product and its files are deleted for good. This can’t be undone.',
      confirmLabel: p.sold ? 'Archive product' : 'Delete product',
    })
    if (!ok) return
    setBusy('delete')
    try {
      const r = await admin(`/products/${p.id}`, { method: 'DELETE' })
      const after = unwrap(r)
      if (after?.status === 'archived') {
        apply(r)
        toast('It has buyers, so it was archived instead of deleted.')
      } else {
        toast('Product deleted')
        navigate('/admin/products')
      }
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setBusy(null)
    }
  }

  /* New product: hold picked images and files in the page. */
  function queue(list, kind) {
    const ok = []
    for (const f of list) {
      const err = tooBig(kind, f.size)
      if (err) toast(`${f.name}: ${err}`, 'error')
      else ok.push(f)
    }
    if (!ok.length) return
    if (kind === 'image') {
      const items = ok.map((file) => {
        const url = URL.createObjectURL(file)
        objectUrls.current.add(url)
        return { key: newKey('img'), name: file.name, url, alt: '', file }
      })
      setDraftImgs((l) => [...l, ...items])
    } else {
      const items = ok.map((file) => ({ key: newKey('file'), name: file.name, size: file.size, file }))
      setDraftFiles((l) => [...l, ...items])
    }
  }

  /* uploads: one at a time, each with its own progress row */
  async function runUploads(list, kind) {
    const items = list.map((f) => ({ key: `${kind}:${f.name}:${f.size}:${Math.random()}`, name: f.name, size: f.size, progress: 0, error: null, kind, file: f }))
    setUploads((u) => [...u, ...items])
    for (const it of items) {
      const err = tooBig(kind, it.size)
      if (err) {
        setUploads((u) => u.map((x) => (x.key === it.key ? { ...x, error: err } : x)))
        continue
      }
      try {
        const r = await upload(`/products/${p.id}/${kind === 'image' ? 'images' : 'files'}`, it.file, {
          fileNameHeader: kind === 'file',
          onProgress: (v) => setUploads((u) => u.map((x) => (x.key === it.key ? { ...x, progress: v } : x))),
        })
        apply(r)
        setUploads((u) => u.filter((x) => x.key !== it.key))
      } catch (err) {
        setUploads((u) => u.map((x) => (x.key === it.key ? { ...x, error: err.message } : x)))
      }
    }
  }

  async function reorder(names) {
    setBusy('images')
    try {
      apply(await admin(`/products/${p.id}`, { method: 'PATCH', body: { image_order: names.map((name) => ({ name, alt: images.find((i) => i.name === name)?.alt || undefined })) } }))
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setBusy(null)
    }
  }

  async function deleteImage(name) {
    setBusy(name)
    try {
      apply(await admin(`/products/${p.id}/images/${encodeURIComponent(name)}`, { method: 'DELETE' }))
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setBusy(null)
    }
  }

  /* Image actions for either mode: on a saved product the keys are image names. */
  function orderImages(keys) {
    if (isNew) setDraftImgs((l) => keys.map((k) => l.find((x) => x.key === k)).filter(Boolean))
    else reorder(keys)
  }
  function dropImage(img) {
    if (!isNew) return deleteImage(img.name)
    setDraftImgs((l) => l.filter((x) => x.key !== img.key))
    if (img.file) {
      URL.revokeObjectURL(img.url)
      objectUrls.current.delete(img.url)
    }
  }

  async function deleteFile(f) {
    const ok = await confirm({
      title: `Delete ${f.name}?`,
      message: p.sold ? 'Buyers who already own this product lose this file too. This can’t be undone.' : 'The file is deleted for good. This can’t be undone.',
      confirmLabel: 'Delete file',
    })
    if (!ok) return
    setBusy(f.id)
    try {
      apply(await admin(`/products/${p.id}/files/${encodeURIComponent(f.id)}`, { method: 'DELETE' }))
      toast('File deleted')
    } catch (err) {
      toast(err.message, 'error')
    } finally {
      setBusy(null)
    }
  }

  const imgUploads = uploads.filter((u) => u.kind === 'image')
  const fileUploads = uploads.filter((u) => u.kind === 'file')
  const fileCount = isNew ? draftFiles.length : files.length
  const totalSize = (isNew ? draftFiles : files).reduce((n, f) => n + (Number(f.size) || 0), 0)
  const discount = Number(form.original_price) > Number(form.price) && Number(form.price) >= 0 ? Math.round((1 - Number(form.price) / Number(form.original_price)) * 100) : null
  const categoryOptions = [...new Set([...(cats.data || []).map((c) => c.name), (isNew ? master : p)?.category].filter(Boolean))]

  return (
    <div className="pb-24">
      <PageHeader
        back={
          <Link to="/admin/products" className="mb-4 inline-flex items-center gap-2 text-xs text-espresso/55 hover:text-espresso">
            <ArrowLeft size={13} /> Products
          </Link>
        }
        eyebrow={
          isNew ? (
            <span className="inline-flex items-center gap-2">
              <Badge tone="outline">Not saved yet</Badge>
              {master && <span className="text-xs text-espresso/55">Copy of {master.name}</span>}
            </span>
          ) : (
            <span className="inline-flex items-center gap-2">
              <StatusBadge status={p.status} />
              {p.featured && (
                <Badge tone="gold">
                  <Star size={10} className="fill-current" aria-hidden /> Featured
                </Badge>
              )}
            </span>
          )
        }
        title={form.name || (isNew ? 'New product' : 'Untitled product')}
        actions={
          isNew ? (
            <>
              <Button loading={busy === 'draft'} disabled={!!busy} onClick={() => create(false)}>
                Save as draft
              </Button>
              <Button variant="primary" icon={Rocket} loading={busy === 'publish'} disabled={!!busy || !draftFiles.length} title={draftFiles.length ? undefined : 'Add a file first'} onClick={() => create(true)}>
                Publish
              </Button>
            </>
          ) : (
            <>
              <Button icon={Copy} onClick={duplicate} title="Open a new product filled in from this one">
                Duplicate
              </Button>
              {p.status === 'published' && (
                <Button icon={Eye} onClick={() => window.open(`/product/${encodeURIComponent(p.id)}`, '_blank', 'noopener')}>
                  View in store
                </Button>
              )}
              {p.status !== 'published' && (
                <Button variant="primary" icon={Rocket} loading={busy === 'status'} onClick={() => setStatus('published')} disabled={!files.length} title={files.length ? undefined : 'Upload a file first'}>
                  {dirty ? 'Save & publish' : 'Publish'}
                </Button>
              )}
            </>
          )
        }
      />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_22rem]">
        {/* Main column */}
        <div className="min-w-0 space-y-6">
          <Card title="Details">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Name" htmlFor="f-name" className="sm:col-span-2">
                <Input id="f-name" value={form.name} onChange={set('name')} autoFocus={isNew && !master} />
              </Field>
              <Field label="Author or brand" htmlFor="f-brand" optional>
                <Input id="f-brand" value={form.brand} onChange={set('brand')} placeholder="Shown above the title" />
              </Field>
              <Field label="Category" htmlFor="f-category" optional hint="Pick one or type a new one">
                <Input id="f-category" list="admin-categories" value={form.category} onChange={set('category')} placeholder="e.g. Ebooks" />
                <datalist id="admin-categories">
                  {categoryOptions.map((c) => (
                    <option key={c} value={c} />
                  ))}
                </datalist>
              </Field>
              <Field label="Short description" htmlFor="f-short" optional hint="One or two lines under the price" className="sm:col-span-2">
                <Textarea id="f-short" rows={2} value={form.short_description} onChange={set('short_description')} />
              </Field>
              <Field label="Description" htmlFor="f-desc" optional hint="Plain text. Line breaks are kept." className="sm:col-span-2">
                <Textarea id="f-desc" rows={9} value={form.description} onChange={set('description')} />
              </Field>
              <Field label="URL slug" htmlFor="f-slug" optional hint={form.slug ? `www.ivanas.store/product/${form.slug}` : 'Made from the name if left empty'} className="sm:col-span-2">
                <Input id="f-slug" value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]+/g, '-') }))} />
              </Field>
            </div>
          </Card>

          <Card
            title="Images"
            description={
              isNew && draftImgs.some((i) => !i.file)
                ? 'The first image is the cover. Images from the original are copied when you save; remove or add any.'
                : 'The first image is the cover. JPEG, PNG, WebP, GIF or AVIF up to 15 MB, saved as WebP.'
            }
          >
            {shownImages.length > 0 && (
              <ul className="mb-5 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
                <AnimatePresence initial={false}>
                  {shownImages.map((img, i) => {
                    const pr = progress[img.key]
                    return (
                      <motion.li key={img.key} layout initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.95 }} className="group relative overflow-hidden rounded-lg border border-espresso/10 bg-espresso/[0.04]">
                        <img src={img.url} alt={img.alt || ''} className={cx('aspect-[3/4] w-full object-cover', (busy === img.key || (typeof pr === 'number' && pr < 1)) && 'opacity-40')} />
                        {i === 0 && <span className="label absolute top-2 left-2 rounded-full bg-espresso px-2 py-0.5 text-[0.5625rem] text-ivory">Cover</span>}
                        {pr !== undefined && (
                          <div className="absolute inset-x-2 bottom-2">
                            {typeof pr === 'string' ? (
                              <p className="rounded-md bg-ivory/95 px-2 py-1 text-[0.6875rem] font-medium" role="alert">
                                {pr}
                              </p>
                            ) : (
                              <ProgressBar value={pr} />
                            )}
                          </div>
                        )}
                        {!creating && (
                          <div className="absolute inset-x-0 bottom-0 flex justify-between gap-1 bg-gradient-to-t from-espresso/70 to-transparent p-2 opacity-100 transition-opacity sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                            <div className="flex gap-1">
                              {i > 0 && (
                                <button type="button" onClick={() => orderImages([img.key, ...shownImages.filter((x) => x.key !== img.key).map((x) => x.key)])} disabled={busy === 'images'} className="rounded-md bg-ivory/90 px-2 py-1 text-[0.6875rem] font-medium">
                                  Make cover
                                </button>
                              )}
                              {i > 0 && (
                                <button
                                  type="button"
                                  aria-label="Move left"
                                  title="Move left"
                                  disabled={busy === 'images'}
                                  onClick={() => {
                                    const keys = shownImages.map((x) => x.key)
                                    ;[keys[i - 1], keys[i]] = [keys[i], keys[i - 1]]
                                    orderImages(keys)
                                  }}
                                  className="rounded-md bg-ivory/90 p-1.5"
                                >
                                  <ArrowLeftRight size={12} />
                                </button>
                              )}
                            </div>
                            <button type="button" aria-label="Remove image" title="Remove image" onClick={() => dropImage(img)} disabled={busy === img.key} className="rounded-md bg-ivory/90 p-1.5">
                              <Trash2 size={12} />
                            </button>
                          </div>
                        )}
                      </motion.li>
                    )
                  })}
                </AnimatePresence>
              </ul>
            )}
            {!creating && (
              <DropZone
                accept="image/jpeg,image/png,image/webp,image/gif,image/avif"
                multiple
                onFiles={(l) => (isNew ? queue(l, 'image') : runUploads(l, 'image'))}
                icon={ImagePlus}
                title={shownImages.length ? 'Add more images' : 'Add a cover image'}
                hint="Drag images here or click to choose"
                compact={shownImages.length > 0}
              />
            )}
            {imgUploads.length > 0 && (
              <ul className="mt-4 space-y-3">
                {imgUploads.map((u) => (
                  <li key={u.key} className="text-xs">
                    <div className="mb-1.5 flex justify-between gap-3">
                      <span className="truncate">{u.name}</span>
                      {u.error ? (
                        <button type="button" onClick={() => setUploads((x) => x.filter((y) => y.key !== u.key))} className="shrink-0 font-medium underline">
                          Dismiss
                        </button>
                      ) : (
                        <span className="text-espresso/50 tabular-nums">{Math.round(u.progress * 100)}%</span>
                      )}
                    </div>
                    {u.error ? <p className="font-medium" role="alert">{u.error}</p> : <ProgressBar value={u.progress} />}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card
            title="Files buyers download"
            description={isNew && master ? 'Files aren’t copied: add this version’s files. Up to 2 GB each, stored encrypted.' : 'Up to 2 GB each, stored encrypted. Buyers get every file listed here.'}
            action={fileCount > 0 && <span className="text-xs text-espresso/55 tabular-nums">{fileCount} · {bytes(totalSize)}</span>}
          >
            {!isNew && files.length > 0 && (
              <ul className="mb-5 divide-y divide-espresso/[0.07] rounded-lg border border-espresso/10">
                {files.map((f) => (
                  <li key={f.id} className={cx('flex items-center gap-3 px-4 py-3', busy === f.id && 'opacity-50')}>
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-espresso text-[0.625rem] font-semibold tracking-wide text-champagne">{(f.format || 'FILE').slice(0, 4)}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">{f.name}</p>
                      <p className="text-xs text-espresso/50">
                        {bytes(f.size)}
                        {f.createdAt && ` · added ${dateShort(f.createdAt)}`}
                      </p>
                    </div>
                    <a href={fileDownloadUrl(f.id)} target="_blank" rel="noopener" className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-espresso/70 hover:bg-espresso/[0.06] hover:text-espresso" aria-label={`Check ${f.name}`} title="Download to check">
                      <Download size={15} strokeWidth={1.6} />
                    </a>
                    <IconButton icon={Trash2} label={`Delete ${f.name}`} onClick={() => deleteFile(f)} disabled={busy === f.id} />
                  </li>
                ))}
              </ul>
            )}
            {isNew && draftFiles.length > 0 && (
              <ul className="mb-5 divide-y divide-espresso/[0.07] rounded-lg border border-espresso/10">
                {draftFiles.map((f) => {
                  const pr = progress[f.key]
                  return (
                    <li key={f.key} className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-espresso text-[0.625rem] font-semibold tracking-wide text-champagne">{(f.name.includes('.') ? f.name.split('.').pop() : 'FILE').toUpperCase().slice(0, 4)}</span>
                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-medium">{f.name}</p>
                          <p className="text-xs text-espresso/50">{typeof pr === 'number' ? `${bytes(f.size * pr)} of ${bytes(f.size)}` : `${bytes(f.size)} · uploads when you save`}</p>
                        </div>
                        {!creating && <IconButton icon={X} label={`Remove ${f.name}`} onClick={() => setDraftFiles((l) => l.filter((x) => x.key !== f.key))} />}
                      </div>
                      {typeof pr === 'number' && (
                        <div className="mt-2">
                          <ProgressBar value={pr} />
                        </div>
                      )}
                      {typeof pr === 'string' && (
                        <p className="mt-2 text-xs font-medium" role="alert">
                          {pr}
                        </p>
                      )}
                    </li>
                  )
                })}
              </ul>
            )}
            {!creating && (
              <DropZone
                multiple
                onFiles={(l) => (isNew ? queue(l, 'file') : runUploads(l, 'file'))}
                icon={UploadCloud}
                title={fileCount ? 'Add more files' : 'Add the product files'}
                hint="PDF, EPUB, ZIP or any other file. Drag here or click to choose."
                compact={fileCount > 0}
              />
            )}
            {fileUploads.length > 0 && (
              <ul className="mt-4 space-y-3">
                {fileUploads.map((u) => (
                  <li key={u.key} className="rounded-lg bg-espresso/[0.03] px-4 py-3 text-xs">
                    <div className="mb-2 flex justify-between gap-3">
                      <span className="truncate font-medium">{u.name}</span>
                      <span className="shrink-0 text-espresso/50 tabular-nums">
                        {u.error ? (
                          <button type="button" onClick={() => setUploads((x) => x.filter((y) => y.key !== u.key))} className="font-medium text-espresso underline">
                            Dismiss
                          </button>
                        ) : (
                          `${bytes(u.size * u.progress)} of ${bytes(u.size)}`
                        )}
                      </span>
                    </div>
                    {u.error ? <p className="font-medium" role="alert">{u.error}</p> : <ProgressBar value={u.progress} />}
                  </li>
                ))}
              </ul>
            )}
          </Card>

          <Card title="Specifications" description="Shown as a table on the product page">
            <SpecsEditor rows={form.specs} onChange={(specs) => setForm((f) => ({ ...f, specs }))} />
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card title="Pricing">
            <div className="space-y-4">
              <Field label="Price" htmlFor="f-price">
                <AffixInput id="f-price" prefix="₹" inputMode="decimal" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value.replace(/[^\d.]/g, '') }))} />
              </Field>
              <Field label="Compare-at price" htmlFor="f-orig" optional hint={discount ? `Shown as ${discount}% off` : 'The higher “was” price, crossed out'}>
                <AffixInput id="f-orig" prefix="₹" inputMode="decimal" value={form.original_price} onChange={(e) => setForm((f) => ({ ...f, original_price: e.target.value.replace(/[^\d.]/g, '') }))} />
              </Field>
            </div>
          </Card>

          <Card title="Access & delivery">
            <div className="space-y-4">
              <Field label="Downloads per file" htmlFor="f-limit" hint="Leave empty for unlimited">
                <AffixInput id="f-limit" inputMode="numeric" value={form.download_limit} onChange={(e) => setForm((f) => ({ ...f, download_limit: e.target.value.replace(/\D/g, '') }))} placeholder="Unlimited" suffix="downloads" />
              </Field>
              <Field label="Access period" htmlFor="f-days" hint="Leave empty to keep access forever">
                <AffixInput id="f-days" inputMode="numeric" value={form.access_days} onChange={(e) => setForm((f) => ({ ...f, access_days: e.target.value.replace(/\D/g, '') }))} placeholder="Forever" suffix="days" />
              </Field>
              <div className="border-t border-espresso/[0.07] pt-4">
                <Toggle checked={form.watermark_pdf} onChange={(v) => setForm((f) => ({ ...f, watermark_pdf: v }))} label="Watermark PDFs" description="Stamp each buyer’s email on their PDF copy" />
              </div>
            </div>
          </Card>

          <Card title="Visibility">
            <div className="space-y-4">
              <Toggle checked={form.featured} onChange={(v) => setForm((f) => ({ ...f, featured: v }))} label="Featured" description="Show on the home page and in Featured" />
              <Field label="Sort order" htmlFor="f-sort" optional hint="Lower numbers come first">
                <Input id="f-sort" inputMode="numeric" value={form.sort_order} onChange={(e) => setForm((f) => ({ ...f, sort_order: e.target.value.replace(/[^\d-]/g, '') }))} />
              </Field>
              <Field label="Tags" optional>
                <TagInput value={form.tags} onChange={(tags) => setForm((f) => ({ ...f, tags }))} />
              </Field>
            </div>
          </Card>

          {!isNew && (
            <Card title="Performance">
              <dl className="grid grid-cols-2 gap-4">
                <div>
                  <dt className="text-xs text-espresso/55">Sold</dt>
                  <dd className="mt-1 font-serif text-3xl tabular-nums">{count(p.sold ?? 0)}</dd>
                </div>
                <div>
                  <dt className="text-xs text-espresso/55">Revenue</dt>
                  <dd className="mt-1 font-serif text-3xl tabular-nums">{rupees(p.revenue ?? 0)}</dd>
                </div>
              </dl>
            </Card>
          )}

          {!isNew && (
            <Card title="Status">
              <div className="space-y-2">
                {p.status === 'published' && (
                  <Button className="w-full" icon={Undo2} loading={busy === 'status'} onClick={() => setStatus('draft')}>
                    Unpublish (move to drafts)
                  </Button>
                )}
                {p.status === 'archived' && (
                  <Button className="w-full" icon={Undo2} loading={busy === 'status'} onClick={() => setStatus('draft')}>
                    Restore to drafts
                  </Button>
                )}
                {p.status !== 'archived' && (
                  <Button className="w-full" icon={Archive} loading={busy === 'status'} onClick={() => setStatus('archived')}>
                    Archive
                  </Button>
                )}
                <Button className="w-full" variant="danger" icon={Trash2} loading={busy === 'delete'} onClick={remove}>
                  Delete product
                </Button>
                {!files.length && <p className="pt-1 text-xs text-espresso/55">Publishing needs at least one file.</p>}
              </div>
            </Card>
          )}
        </div>
      </div>

      {/* New product: a save bar that stays put. Saved product: the unsaved-changes bar. */}
      <AnimatePresence>
        {(isNew || dirty) && (
          <motion.div initial={{ y: 80, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 80, opacity: 0 }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }} className="fixed inset-x-0 bottom-0 z-40 p-3 lg:left-64 lg:p-5">
            <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-3 rounded-xl bg-espresso px-4 py-3 text-ivory shadow-2xl sm:px-5">
              <p className="flex items-center gap-2.5 text-sm">
                <span className="h-2 w-2 rounded-full bg-champagne" aria-hidden />
                {isNew ? (creating ? 'Saving and uploading…' : draftFiles.length ? 'Not saved yet' : 'Not saved yet. Add a file to publish.') : 'Unsaved changes'}
              </p>
              {isNew ? (
                <div className="flex gap-2">
                  <button type="button" onClick={() => create(false)} disabled={!!busy} className="h-9 rounded-lg px-4 text-sm text-ivory/75 hover:bg-ivory/10 hover:text-ivory disabled:opacity-50">
                    {busy === 'draft' ? 'Saving…' : 'Save as draft'}
                  </button>
                  <button type="button" onClick={() => create(true)} disabled={!!busy || !draftFiles.length} className="inline-flex h-9 items-center gap-2 rounded-lg bg-champagne px-5 text-sm font-medium text-espresso hover:bg-champagne/90 disabled:opacity-50">
                    <Rocket size={14} aria-hidden />
                    {busy === 'publish' ? 'Publishing…' : 'Publish'}
                  </button>
                </div>
              ) : (
                <div className="flex gap-2">
                  <button type="button" onClick={() => setForm(base)} className="h-9 rounded-lg px-4 text-sm text-ivory/75 hover:bg-ivory/10 hover:text-ivory">
                    Discard
                  </button>
                  <button type="button" onClick={save} disabled={saving} className="inline-flex h-9 items-center gap-2 rounded-lg bg-champagne px-5 text-sm font-medium text-espresso hover:bg-champagne/90 disabled:opacity-50">
                    {saving && <FileText size={14} className="animate-pulse" aria-hidden />}
                    {saving ? 'Saving…' : 'Save changes'}
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
