import { useEffect, useState } from 'react'
import { Link, Navigate, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import { AlertCircle, ChevronDown, LoaderCircle, Lock } from 'lucide-react'
import ProductImage from '../components/ui/ProductImage'
import { EmptyState, ErrorState } from '../components/ui/States'
import { useAuth } from '../context/AuthContext'
import { useStore } from '../context/StoreContext'
import { quoteBag, placeOrder } from '../lib/shop'
import { openCheckout } from '../lib/cashfree'
import { formatPrice } from '../lib/format'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const STATES = [
  'Andaman and Nicobar Islands', 'Andhra Pradesh', 'Arunachal Pradesh', 'Assam', 'Bihar', 'Chandigarh', 'Chhattisgarh',
  'Dadra and Nagar Haveli and Daman and Diu', 'Delhi', 'Goa', 'Gujarat', 'Haryana', 'Himachal Pradesh', 'Jammu and Kashmir',
  'Jharkhand', 'Karnataka', 'Kerala', 'Ladakh', 'Lakshadweep', 'Madhya Pradesh', 'Maharashtra', 'Manipur', 'Meghalaya',
  'Mizoram', 'Nagaland', 'Odisha', 'Puducherry', 'Punjab', 'Rajasthan', 'Sikkim', 'Tamil Nadu', 'Telangana', 'Tripura',
  'Uttar Pradesh', 'Uttarakhand', 'West Bengal',
]
const ADDRESS_KEY = 'ivanas.address.v1'
const rupees = (paise) => formatPrice(paise / 100)

function Field({ id, label, error, children, className = '' }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="label text-[0.625rem] text-espresso/70">
        {label}
      </label>
      {children}
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-espresso" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}

const inputCls = (err) =>
  `mt-1.5 min-h-12 w-full border bg-transparent px-4 text-[0.9375rem] focus:outline-none ${err ? 'border-espresso' : 'border-espresso/25 focus:border-espresso'}`

export default function Checkout() {
  useDocumentTitle('Checkout')
  const { user, ready } = useAuth()
  const { cart, removeFromCart } = useStore()
  const location = useLocation()

  const [address, setAddress] = useState(() => {
    try {
      return { line1: '', line2: '', city: '', state: '', pincode: '', ...JSON.parse(localStorage.getItem(ADDRESS_KEY) || '{}') }
    } catch {
      return { line1: '', line2: '', city: '', state: '', pincode: '' }
    }
  })
  const [contact, setContact] = useState({ name: '', phone: '' })
  const [errors, setErrors] = useState({})
  const [quote, setQuote] = useState({ data: null, loading: true, error: null })
  const [paying, setPaying] = useState(false)
  const [payError, setPayError] = useState('')
  const [nonce, setNonce] = useState(0)

  useEffect(() => {
    if (user) setContact((c) => ({ name: c.name || user.name || '', phone: c.phone || user.phone || '' }))
  }, [user])

  const itemsKey = JSON.stringify(cart.map((l) => [l.product.id, l.size, l.quantity]))

  // Prices always come from the server, never from the bag.
  useEffect(() => {
    if (!cart.length) return
    const controller = new AbortController()
    setQuote((q) => ({ ...q, loading: true, error: null }))
    quoteBag(cart, controller.signal)
      .then((data) => setQuote({ data, loading: false, error: null }))
      .catch((error) => error?.name !== 'AbortError' && setQuote({ data: null, loading: false, error }))
    return () => controller.abort()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [itemsKey, nonce])

  if (!ready) return <div className="min-h-[60vh]" aria-busy="true" />
  if (!user) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname)}`} replace />
  if (!cart.length)
    return (
      <div className="container-luxe py-20">
        <EmptyState title="Your bag is empty" message="Add a few pieces you love, then come back to check out." action={{ label: 'Shop new arrivals', to: '/shop?view=new' }} />
      </div>
    )

  const q = quote.data
  const keyOf = (u) => `${u.productId}::${u.size || ''}`

  function update(setter, key) {
    return (e) => {
      setter((s) => ({ ...s, [key]: e.target.value }))
      setErrors((er) => ({ ...er, [key]: undefined }))
    }
  }

  async function pay(e) {
    e.preventDefault()
    setPayError('')
    setPaying(true)
    try {
      localStorage.setItem(ADDRESS_KEY, JSON.stringify(address))
      const r = await placeOrder(cart, { ...contact, ...address })
      await openCheckout({ paymentSessionId: r.paymentSessionId, mode: r.mode })
      // With redirectTarget "_self" the browser navigates to Cashfree; nothing more to do here.
    } catch (err) {
      setPaying(false)
      const fields = err.data?.field_errors ?? err.data?.fields
      if (fields) {
        setErrors(fields)
        document.getElementById(Object.keys(fields)[0])?.focus()
      }
      if (err.quote) setQuote({ data: err.quote, loading: false, error: null })
      setPayError(err.message)
    }
  }

  const invalid = (k) => ({ 'aria-invalid': Boolean(errors[k]), 'aria-describedby': errors[k] ? `${k}-error` : undefined })

  return (
    <div className="container-luxe pt-10 pb-24 lg:pt-14">
      <header className="mb-10 lg:mb-14">
        <p className="label text-espresso/70">Secure checkout</p>
        <h1 className="mt-3 font-serif text-5xl leading-none sm:text-6xl">Checkout</h1>
      </header>

      <form onSubmit={pay} noValidate className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="space-y-12 lg:col-span-7">
          <section aria-labelledby="contact-title">
            <h2 id="contact-title" className="mb-6 flex items-baseline justify-between border-b border-champagne/50 pb-3 font-serif text-2xl">
              Contact
              <span className="font-sans text-xs text-espresso/70">{user.email}</span>
            </h2>
            <div className="grid gap-6 sm:grid-cols-2">
              <Field id="name" label="Full name" error={errors.name}>
                <input id="name" autoComplete="name" value={contact.name} onChange={update(setContact, 'name')} className={inputCls(errors.name)} {...invalid('name')} />
              </Field>
              <Field id="phone" label="Mobile number" error={errors.phone}>
                <div className={`mt-1.5 flex min-h-12 items-center border ${errors.phone ? 'border-espresso' : 'border-espresso/25 focus-within:border-espresso'}`}>
                  <span className="pl-4 text-[0.9375rem] text-espresso/70">+91</span>
                  <input
                    id="phone"
                    type="tel"
                    inputMode="numeric"
                    autoComplete="tel-national"
                    maxLength={10}
                    value={contact.phone}
                    onChange={(e) => {
                      setContact((c) => ({ ...c, phone: e.target.value.replace(/\D/g, '').slice(0, 10) }))
                      setErrors((er) => ({ ...er, phone: undefined }))
                    }}
                    className="w-full bg-transparent px-3 text-[0.9375rem] focus:outline-none"
                    {...invalid('phone')}
                  />
                </div>
              </Field>
            </div>
          </section>

          <section aria-labelledby="delivery-title">
            <h2 id="delivery-title" className="mb-6 border-b border-champagne/50 pb-3 font-serif text-2xl">
              Delivery address
            </h2>
            <div className="grid gap-6 sm:grid-cols-6">
              <Field id="line1" label="House no., building, street" error={errors.line1} className="sm:col-span-6">
                <input id="line1" autoComplete="address-line1" value={address.line1} onChange={update(setAddress, 'line1')} className={inputCls(errors.line1)} {...invalid('line1')} />
              </Field>
              <Field id="line2" label="Area, landmark (optional)" className="sm:col-span-6">
                <input id="line2" autoComplete="address-line2" value={address.line2} onChange={update(setAddress, 'line2')} className={inputCls()} />
              </Field>
              <Field id="city" label="City" error={errors.city} className="sm:col-span-2">
                <input id="city" autoComplete="address-level2" value={address.city} onChange={update(setAddress, 'city')} className={inputCls(errors.city)} {...invalid('city')} />
              </Field>
              <Field id="state" label="State" error={errors.state} className="sm:col-span-2">
                <div className="relative">
                  <select id="state" autoComplete="address-level1" value={address.state} onChange={update(setAddress, 'state')} className={`${inputCls(errors.state)} appearance-none pr-10`} {...invalid('state')}>
                    <option value="">Select</option>
                    {STATES.map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  <ChevronDown size={14} className="pointer-events-none absolute top-1/2 right-4 mt-0.5 -translate-y-1/2" aria-hidden />
                </div>
              </Field>
              <Field id="pincode" label="PIN code" error={errors.pincode} className="sm:col-span-2">
                <input
                  id="pincode"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  maxLength={6}
                  value={address.pincode}
                  onChange={(e) => {
                    setAddress((a) => ({ ...a, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) }))
                    setErrors((er) => ({ ...er, pincode: undefined }))
                  }}
                  className={inputCls(errors.pincode)}
                  {...invalid('pincode')}
                />
              </Field>
            </div>
          </section>
        </div>

        {/* Order summary */}
        <aside className="lg:col-span-5" aria-labelledby="summary-title">
          <div className="border border-champagne/60 p-6 sm:p-8 lg:sticky lg:top-8">
            <h2 id="summary-title" className="mb-6 font-serif text-2xl">
              Order summary
            </h2>

            {quote.loading && !q ? (
              <div className="flex justify-center py-10" role="status">
                <LoaderCircle className="animate-spin" size={20} aria-label="Calculating" />
              </div>
            ) : quote.error ? (
              <ErrorState title="Couldn’t price your bag" message={quote.error.message} onRetry={() => setNonce((n) => n + 1)} />
            ) : q ? (
              <>
                {q.unavailable.length > 0 && (
                  <div className="mb-6 border-l-2 border-champagne bg-espresso/[0.03] p-4" role="alert">
                    <p className="flex items-center gap-2 text-sm font-medium">
                      <AlertCircle size={15} aria-hidden /> Some pieces need your attention
                    </p>
                    <ul className="mt-3 space-y-2 text-xs">
                      {q.unavailable.map((u) => {
                        const line = cart.find((l) => l.key === u.key)
                        return (
                          <li key={u.key} className="flex items-start justify-between gap-3">
                            <span>
                              <span className="font-medium">{line?.product.name || 'An item'}</span> — {u.reason}
                            </span>
                            {line && (
                              <button type="button" onClick={() => removeFromCart(line.key)} className="shrink-0 underline underline-offset-4">
                                Remove
                              </button>
                            )}
                          </li>
                        )
                      })}
                    </ul>
                    <Link to="/shop" className="mt-3 inline-block text-xs underline decoration-champagne underline-offset-4">
                      Continue shopping
                    </Link>
                  </div>
                )}

                <ul className="divide-y divide-champagne/30">
                  {q.lines.map((l) => (
                    <li key={keyOf(l)} className="flex gap-4 py-4 first:pt-0">
                      <div className="relative w-16 shrink-0">
                        <ProductImage sources={l.image ? [l.image] : []} alt="" className="aspect-[3/4]" />
                        <span className="absolute -top-2 -right-2 flex h-5 min-w-5 items-center justify-center rounded-full bg-espresso px-1 text-[0.625rem] text-ivory tabular-nums">
                          {l.quantity}
                        </span>
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="line-clamp-2 text-sm leading-snug">{l.name}</p>
                        {l.size && <p className="mt-1 text-xs text-espresso/70">Size {l.size}</p>}
                      </div>
                      <p className="text-sm tabular-nums">{rupees(l.linePaise)}</p>
                    </li>
                  ))}
                </ul>

                {q.lines.length > 0 && (
                <dl className="mt-6 space-y-3 border-t border-champagne/50 pt-6 text-sm">
                  <div className="flex justify-between">
                    <dt className="text-espresso/75">Subtotal</dt>
                    <dd className="tabular-nums">{rupees(q.subtotalPaise)}</dd>
                  </div>
                  <div className="flex justify-between">
                    <dt className="text-espresso/75">Shipping</dt>
                    <dd className="tabular-nums">{q.shippingPaise ? rupees(q.shippingPaise) : 'Complimentary'}</dd>
                  </div>
                  {q.shippingPaise > 0 && q.freeShippingThresholdPaise > q.subtotalPaise && (
                    <p className="text-xs text-espresso/70">Add {rupees(q.freeShippingThresholdPaise - q.subtotalPaise)} more for complimentary shipping.</p>
                  )}
                  <div className="flex items-baseline justify-between border-t border-champagne/50 pt-4">
                    <dt className="label">Total</dt>
                    <dd className="font-serif text-3xl tabular-nums">{rupees(q.totalPaise)}</dd>
                  </div>
                </dl>
                )}

                {payError && (
                  <p className="mt-5 border-l-2 border-champagne pl-3 text-sm" role="alert">
                    {payError}
                  </p>
                )}

                <motion.button
                  whileTap={{ scale: 0.99 }}
                  type="submit"
                  disabled={paying || quote.loading || !q.lines.length || q.unavailable.length > 0}
                  className="btn-primary mt-6 w-full"
                >
                  {paying ? (
                    <LoaderCircle size={16} className="animate-spin" aria-label="Opening payment" />
                  ) : (
                    <>
                      <Lock size={13} aria-hidden /> Pay {rupees(q.totalPaise)}
                    </>
                  )}
                </motion.button>
                <p className="mt-3 text-center text-xs text-espresso/70">UPI, cards & net banking via Cashfree Payments.</p>
              </>
            ) : null}
          </div>
        </aside>
      </form>
    </div>
  )
}
