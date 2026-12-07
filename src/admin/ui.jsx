/* Admin UI kit: small, consistent building blocks in the store's three-colour palette. */
import { createContext, useCallback, useContext, useEffect, useId, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { AlertTriangle, Check, ChevronLeft, ChevronRight, Inbox, LoaderCircle, Search, X } from 'lucide-react'

export const cx = (...c) => c.filter(Boolean).join(' ')

/* ------------------------------------------------------------------ layout */

export function PageHeader({ eyebrow, title, description, actions, back }) {
  return (
    <header className="mb-8 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
      <div className="min-w-0">
        {back}
        {eyebrow && <p className="label text-[0.625rem] text-espresso/55">{eyebrow}</p>}
        <h1 className="mt-1.5 font-serif text-[2.5rem] leading-[1.05] [overflow-wrap:anywhere]">{title}</h1>
        {description && <p className="mt-2 max-w-2xl text-sm text-espresso/65">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  )
}

export function Card({ title, description, action, children, className = '', bodyClass = 'p-5 sm:p-6', id }) {
  return (
    <section id={id} className={cx('rounded-xl border border-espresso/10 bg-ivory shadow-[0_1px_0_rgb(48_36_31/0.04)]', className)}>
      {(title || action) && (
        <div className="flex items-start justify-between gap-4 border-b border-espresso/[0.07] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            {title && <h2 className="text-[0.9375rem] font-medium">{title}</h2>}
            {description && <p className="mt-0.5 text-xs text-espresso/60">{description}</p>}
          </div>
          {action && <div className="shrink-0">{action}</div>}
        </div>
      )}
      <div className={bodyClass}>{children}</div>
    </section>
  )
}

export function Stat({ label, value, hint, icon: Icon, loading }) {
  return (
    <div className="rounded-xl border border-espresso/10 bg-ivory p-5">
      <div className="flex items-center justify-between">
        <p className="label text-[0.625rem] text-espresso/60">{label}</p>
        {Icon && (
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-champagne/15 text-espresso/80">
            <Icon size={15} strokeWidth={1.6} aria-hidden />
          </span>
        )}
      </div>
      {loading ? (
        <div className="mt-3 h-9 w-28 animate-pulse rounded bg-espresso/[0.06]" />
      ) : (
        <p className="mt-2 font-serif text-[2.25rem] leading-none tabular-nums">{value}</p>
      )}
      {hint && <p className="mt-2 text-xs text-espresso/55">{hint}</p>}
    </div>
  )
}

/* ------------------------------------------------------------------ buttons */

const BTN = {
  primary: 'bg-espresso text-ivory hover:bg-espresso/88 shadow-sm',
  secondary: 'border border-espresso/15 bg-ivory text-espresso hover:border-espresso/40',
  ghost: 'text-espresso/75 hover:bg-espresso/[0.05] hover:text-espresso',
  danger: 'border border-espresso/15 bg-ivory text-espresso hover:bg-espresso hover:text-ivory',
  gold: 'bg-champagne text-espresso hover:bg-champagne/85',
}

export function Button({ variant = 'secondary', size = 'md', loading, icon: Icon, children, className = '', ...props }) {
  const sz = size === 'sm' ? 'h-8 px-3 text-xs gap-1.5' : 'h-10 px-4 text-[0.8125rem] gap-2'
  return (
    <button
      type="button"
      {...props}
      disabled={props.disabled || loading}
      className={cx(
        'inline-flex shrink-0 items-center justify-center rounded-lg font-medium whitespace-nowrap transition-colors duration-200 disabled:cursor-not-allowed disabled:opacity-45',
        sz,
        BTN[variant],
        className,
      )}
    >
      {loading ? <LoaderCircle size={size === 'sm' ? 13 : 15} className="animate-spin" aria-hidden /> : Icon && <Icon size={size === 'sm' ? 13 : 15} strokeWidth={1.7} aria-hidden />}
      {children}
    </button>
  )
}

export function IconButton({ icon: Icon, label, className = '', ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      {...props}
      className={cx('inline-flex h-8 w-8 items-center justify-center rounded-lg text-espresso/70 transition-colors hover:bg-espresso/[0.06] hover:text-espresso disabled:opacity-35', className)}
    >
      <Icon size={15} strokeWidth={1.6} aria-hidden />
    </button>
  )
}

/* ------------------------------------------------------------------ badges */

const TONES = {
  solid: 'bg-espresso text-ivory',
  gold: 'bg-champagne/25 text-espresso',
  outline: 'border border-espresso/20 text-espresso/80',
  muted: 'bg-espresso/[0.06] text-espresso/60',
}

export function Badge({ tone = 'muted', dot, children, className = '' }) {
  return (
    <span className={cx('inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[0.6875rem] font-medium whitespace-nowrap', TONES[tone], className)}>
      {dot && <span className={cx('h-1.5 w-1.5 rounded-full', tone === 'solid' ? 'bg-champagne' : 'bg-current opacity-70')} aria-hidden />}
      {children}
    </span>
  )
}

const STATUS = {
  paid: ['Paid', 'solid'],
  published: ['Published', 'solid'],
  pending_payment: ['Awaiting payment', 'gold'],
  pending: ['Awaiting payment', 'gold'],
  draft: ['Draft', 'gold'],
  payment_failed: ['Payment failed', 'outline'],
  failed: ['Payment failed', 'outline'],
  cancelled: ['Cancelled', 'muted'],
  refunded: ['Refunded', 'outline'],
  archived: ['Archived', 'muted'],
  active: ['Active', 'solid'],
  inactive: ['Off', 'muted'],
  expired: ['Expired', 'muted'],
  scheduled: ['Scheduled', 'gold'],
  revoked: ['Revoked', 'outline'],
}

export const statusLabel = (s) => STATUS[s]?.[0] || (s ? String(s).replace(/_/g, ' ') : '–')

export function StatusBadge({ status }) {
  const [label, tone] = STATUS[status] || [statusLabel(status), 'muted']
  return (
    <Badge tone={tone} dot>
      {label}
    </Badge>
  )
}

/* ------------------------------------------------------------------ forms */

export const inputCls =
  'h-10 w-full rounded-lg border border-espresso/15 bg-ivory px-3 text-sm text-espresso placeholder:text-espresso/35 transition-colors focus:border-espresso/60 focus:outline-none disabled:opacity-50'

export function Field({ label, hint, error, children, className = '', htmlFor, optional }) {
  return (
    <div className={className}>
      {label && (
        <label htmlFor={htmlFor} className="mb-1.5 flex items-baseline justify-between gap-2 text-xs font-medium text-espresso/80">
          <span>{label}</span>
          {optional && <span className="font-normal text-espresso/45">Optional</span>}
        </label>
      )}
      {children}
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-espresso" role="alert">
          {error}
        </p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-espresso/55">{hint}</p>
      )}
    </div>
  )
}

export function Input({ className = '', invalid, ...props }) {
  return <input {...props} className={cx(inputCls, invalid && 'border-espresso', className)} aria-invalid={invalid || undefined} />
}

export function Textarea({ className = '', rows = 4, ...props }) {
  return <textarea rows={rows} {...props} className={cx(inputCls, 'h-auto py-2.5 leading-relaxed', className)} />
}

export function Select({ className = '', children, ...props }) {
  return (
    <select {...props} className={cx(inputCls, 'appearance-none bg-[length:12px] bg-[right_0.75rem_center] bg-no-repeat pr-8', className)} style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg xmlns=%27http://www.w3.org/2000/svg%27 viewBox=%270 0 24 24%27 fill=%27none%27 stroke=%27%2330241f%27 stroke-width=%272%27%3E%3Cpath d=%27m6 9 6 6 6-6%27/%3E%3C/svg%3E")' }}>
      {children}
    </select>
  )
}

/** Input with a fixed prefix such as ₹. */
export function AffixInput({ prefix, suffix, className = '', ...props }) {
  return (
    <div className={cx('flex h-10 items-center rounded-lg border border-espresso/15 bg-ivory focus-within:border-espresso/60', className)}>
      {prefix && <span className="pl-3 text-sm text-espresso/50">{prefix}</span>}
      <input {...props} className="h-full w-full min-w-0 bg-transparent px-3 text-sm tabular-nums placeholder:text-espresso/35 focus:outline-none" />
      {suffix && <span className="pr-3 text-xs text-espresso/50">{suffix}</span>}
    </div>
  )
}

export function Toggle({ checked, onChange, label, description, disabled }) {
  const id = useId()
  return (
    <div className="flex items-start justify-between gap-4">
      <div className="min-w-0">
        <label htmlFor={id} className="text-sm font-medium">
          {label}
        </label>
        {description && <p className="mt-0.5 text-xs text-espresso/55">{description}</p>}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={Boolean(checked)}
        disabled={disabled}
        onClick={() => onChange(!checked)}
        className={cx('relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors duration-200 disabled:opacity-40', checked ? 'bg-espresso' : 'bg-espresso/15')}
      >
        <span className={cx('absolute top-1 left-1 h-4 w-4 rounded-full bg-ivory shadow transition-transform duration-200', checked && 'translate-x-5')} />
      </button>
    </div>
  )
}

export function SearchInput({ value, onChange, placeholder = 'Search', delay = 300, className = '' }) {
  const [text, setText] = useState(value || '')
  const first = useRef(true)
  useEffect(() => {
    setText(value || '')
  }, [value])
  useEffect(() => {
    if (first.current) {
      first.current = false
      return
    }
    const t = setTimeout(() => text !== (value || '') && onChange(text.trim()), delay)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [text])
  return (
    <div className={cx('relative', className)}>
      <Search size={15} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-espresso/40" aria-hidden />
      <input type="search" value={text} onChange={(e) => setText(e.target.value)} placeholder={placeholder} aria-label={placeholder} className={cx(inputCls, 'pl-9')} />
    </div>
  )
}

/** Pill tabs used as filters. options: [{ value, label, count? }] */
export function Tabs({ options, value, onChange }) {
  return (
    <div className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1">
      {options.map((o) => (
        <button
          key={o.value}
          type="button"
          onClick={() => onChange(o.value)}
          aria-pressed={value === o.value}
          className={cx(
            'inline-flex h-8 shrink-0 items-center gap-2 rounded-full px-3.5 text-xs font-medium transition-colors',
            value === o.value ? 'bg-espresso text-ivory' : 'text-espresso/65 hover:bg-espresso/[0.06] hover:text-espresso',
          )}
        >
          {o.label}
          {o.count != null && <span className={cx('tabular-nums', value === o.value ? 'text-champagne' : 'text-espresso/40')}>{o.count}</span>}
        </button>
      ))}
    </div>
  )
}

/* ------------------------------------------------------------------ tables */

export function Table({ children, className = '' }) {
  return (
    <div className={cx('overflow-x-auto', className)}>
      <table className="w-full min-w-[40rem] text-left text-sm">{children}</table>
    </div>
  )
}
export const Th = ({ children, className = '', ...p }) => (
  <th scope="col" {...p} className={cx('label border-b border-espresso/[0.08] px-4 py-3 text-[0.625rem] font-medium whitespace-nowrap text-espresso/55 first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6', className)}>
    {children}
  </th>
)
export const Td = ({ children, className = '', ...p }) => (
  <td {...p} className={cx('border-b border-espresso/[0.06] px-4 py-3.5 align-middle first:pl-5 last:pr-5 sm:first:pl-6 sm:last:pr-6', className)}>
    {children}
  </td>
)

export function Pagination({ offset, limit, total, onChange }) {
  if (!total || total <= limit) return null
  const page = Math.floor(offset / limit) + 1
  const pages = Math.ceil(total / limit)
  return (
    <div className="flex items-center justify-between gap-4 px-5 py-3 text-xs text-espresso/60 sm:px-6">
      <span className="tabular-nums">
        {offset + 1}–{Math.min(offset + limit, total)} of {total.toLocaleString('en-IN')}
      </span>
      <div className="flex items-center gap-1">
        <IconButton icon={ChevronLeft} label="Previous page" disabled={page <= 1} onClick={() => onChange(offset - limit)} />
        <span className="px-2 tabular-nums">
          {page} / {pages}
        </span>
        <IconButton icon={ChevronRight} label="Next page" disabled={page >= pages} onClick={() => onChange(offset + limit)} />
      </div>
    </div>
  )
}

/* ------------------------------------------------------------------ states */

export function Spinner({ label = 'Loading', className = '' }) {
  return (
    <div className={cx('flex items-center justify-center py-16 text-espresso/50', className)} role="status">
      <LoaderCircle size={20} className="animate-spin" aria-label={label} />
    </div>
  )
}

export function Empty({ icon: Icon = Inbox, title, message, action }) {
  return (
    <div className="flex flex-col items-center px-6 py-14 text-center">
      <span className="flex h-12 w-12 items-center justify-center rounded-full bg-champagne/15 text-espresso/70">
        <Icon size={20} strokeWidth={1.5} aria-hidden />
      </span>
      <p className="mt-4 font-serif text-2xl">{title}</p>
      {message && <p className="mt-1.5 max-w-sm text-sm text-espresso/60">{message}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  )
}

export function ErrorNote({ error, onRetry }) {
  if (!error) return null
  return (
    <div className="flex items-start gap-3 rounded-lg border border-espresso/15 bg-champagne/10 px-4 py-3 text-sm" role="alert">
      <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden />
      <p className="min-w-0 flex-1">{error.message || String(error)}</p>
      {onRetry && (
        <button type="button" onClick={onRetry} className="shrink-0 text-xs font-medium underline underline-offset-4">
          Retry
        </button>
      )}
    </div>
  )
}

export function SkeletonRows({ rows = 6, cols = 5 }) {
  return (
    <tbody>
      {Array.from({ length: rows }, (_, r) => (
        <tr key={r}>
          {Array.from({ length: cols }, (_, c) => (
            <Td key={c}>
              <div className="h-3.5 animate-pulse rounded bg-espresso/[0.06]" style={{ width: `${40 + ((r * 7 + c * 13) % 50)}%` }} />
            </Td>
          ))}
        </tr>
      ))}
    </tbody>
  )
}

/* ------------------------------------------------------------------ overlays */

export function Modal({ open, onClose, title, description, children, footer, size = 'md' }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  const width = size === 'lg' ? 'max-w-2xl' : size === 'sm' ? 'max-w-sm' : 'max-w-md'
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70] flex items-end justify-center p-0 sm:items-center sm:p-6" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-espresso/40 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ opacity: 0, y: 24, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            className={cx('relative flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl bg-ivory shadow-2xl sm:rounded-2xl', width)}
          >
            <div className="flex items-start justify-between gap-4 px-6 pt-6">
              <div>
                <h2 className="font-serif text-[1.75rem] leading-tight">{title}</h2>
                {description && <p className="mt-1 text-sm text-espresso/60">{description}</p>}
              </div>
              <IconButton icon={X} label="Close" onClick={onClose} className="-mt-1 -mr-2" />
            </div>
            <div className="overflow-y-auto px-6 py-5">{children}</div>
            {footer && <div className="flex justify-end gap-2 border-t border-espresso/[0.07] bg-espresso/[0.02] px-6 py-4">{footer}</div>}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/** Right-hand slide-over panel for editing. */
export function Sheet({ open, onClose, title, description, children, footer }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose?.()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, onClose])
  return (
    <AnimatePresence>
      {open && (
        <motion.div className="fixed inset-0 z-[70]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
          <div className="absolute inset-0 bg-espresso/35 backdrop-blur-[2px]" onClick={onClose} aria-hidden />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label={title}
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
            className="absolute inset-y-0 right-0 flex w-full max-w-lg flex-col bg-ivory shadow-2xl"
          >
            <div className="flex items-start justify-between gap-4 border-b border-espresso/[0.07] px-6 py-5">
              <div>
                <h2 className="font-serif text-[1.75rem] leading-tight">{title}</h2>
                {description && <p className="mt-1 text-sm text-espresso/60">{description}</p>}
              </div>
              <IconButton icon={X} label="Close" onClick={onClose} className="-mr-2" />
            </div>
            <div className="flex-1 overflow-y-auto px-6 py-6">{children}</div>
            {footer && <div className="flex justify-end gap-2 border-t border-espresso/[0.07] px-6 py-4">{footer}</div>}
          </motion.aside>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

/* ------------------------------------------------------------------ toasts & confirm */

const FeedbackContext = createContext(null)

export function FeedbackProvider({ children }) {
  const [toasts, setToasts] = useState([])
  const [confirmState, setConfirmState] = useState(null)

  const toast = useCallback((message, kind = 'ok') => {
    const id = Math.random().toString(36).slice(2)
    setToasts((t) => [...t, { id, message, kind }])
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === 'error' ? 6000 : 3500)
  }, [])

  /** confirm({ title, message, confirmLabel, danger }) → Promise<boolean> */
  const confirm = useCallback((opts) => new Promise((resolve) => setConfirmState({ ...opts, resolve })), [])
  const close = (v) => {
    confirmState?.resolve(v)
    setConfirmState(null)
  }

  return (
    <FeedbackContext.Provider value={{ toast, confirm }}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-4 z-[80] flex flex-col items-center gap-2 px-4 sm:right-6 sm:left-auto sm:items-end" aria-live="polite">
        <AnimatePresence>
          {toasts.map((t) => (
            <motion.div
              key={t.id}
              layout
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
              className={cx('pointer-events-auto flex max-w-sm items-start gap-2.5 rounded-xl px-4 py-3 text-sm shadow-xl', t.kind === 'error' ? 'border border-espresso/20 bg-ivory text-espresso' : 'bg-espresso text-ivory')}
              role={t.kind === 'error' ? 'alert' : 'status'}
            >
              {t.kind === 'error' ? <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden /> : <Check size={16} className="mt-0.5 shrink-0 text-champagne" aria-hidden />}
              <span>{t.message}</span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <Modal
        open={Boolean(confirmState)}
        onClose={() => close(false)}
        title={confirmState?.title || 'Are you sure?'}
        size="sm"
        footer={
          <>
            <Button variant="ghost" onClick={() => close(false)}>
              Cancel
            </Button>
            <Button variant={confirmState?.danger ? 'primary' : 'primary'} onClick={() => close(true)} autoFocus>
              {confirmState?.confirmLabel || 'Confirm'}
            </Button>
          </>
        }
      >
        <p className="text-sm leading-relaxed text-espresso/75">{confirmState?.message}</p>
      </Modal>
    </FeedbackContext.Provider>
  )
}

export const useFeedback = () => useContext(FeedbackContext)

/* ------------------------------------------------------------------ data hook */

/** useLoad(loader, deps) → { data, error, loading, reload, setData } */
export function useLoad(loader, deps) {
  const [state, setState] = useState({ data: null, error: null, loading: true })
  const [nonce, setNonce] = useState(0)
  useEffect(() => {
    const controller = new AbortController()
    setState((s) => ({ ...s, error: null, loading: true }))
    loader(controller.signal)
      .then((data) => !controller.signal.aborted && setState({ data, error: null, loading: false }))
      .catch((error) => {
        if (controller.signal.aborted || error?.name === 'AbortError') return
        setState((s) => ({ data: s.data, error, loading: false }))
      })
    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...deps, nonce])
  const setData = useCallback((fn) => setState((s) => ({ ...s, data: typeof fn === 'function' ? fn(s.data) : fn })), [])
  return { ...state, reload: () => setNonce((n) => n + 1), setData }
}
