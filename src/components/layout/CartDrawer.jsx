import { Link, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { Minus, Plus, X } from 'lucide-react'
import Drawer from './Drawer'
import ProductImage from '../ui/ProductImage'
import { useStore } from '../../context/StoreContext'
import { formatPrice, FREE_SHIPPING_THRESHOLD } from '../../lib/format'
import { lineStock, useLiveProducts } from '../../hooks/useLiveProducts'

export default function CartDrawer() {
  const { cart, cartOpen, setCartOpen, subtotal, cartCount, updateQuantity, removeFromCart } = useStore()
  const close = () => setCartOpen(false)
  const navigate = useNavigate()
  const live = useLiveProducts(cart.map((l) => l.product.id), cartOpen)
  const stockOf = (line) => lineStock(live[line.product.id], line.size)
  const soldOutCount = cart.filter((l) => stockOf(l).soldOut).length
  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD - subtotal)
  const progress = Math.min(100, (subtotal / FREE_SHIPPING_THRESHOLD) * 100)

  return (
    <Drawer open={cartOpen} onClose={close} side="right" label="Shopping bag">
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-champagne/40 px-6">
        <h2 className="label">Your bag {cartCount > 0 && <span className="text-espresso/70">({cartCount})</span>}</h2>
        <button type="button" onClick={close} aria-label="Close bag" className="-mr-2 p-2">
          <X size={20} strokeWidth={1.25} />
        </button>
      </div>

      {cart.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center px-8 text-center">
          <span className="mb-6 h-10 w-px bg-champagne" aria-hidden />
          <p className="font-serif text-3xl">Your bag is empty</p>
          <p className="mt-3 text-sm text-espresso/70">Discover pieces made to be lived in.</p>
          <Link to="/shop?view=new" onClick={close} className="btn-primary mt-8">
            Shop new arrivals
          </Link>
        </div>
      ) : (
        <>
          <div className="shrink-0 border-b border-champagne/40 px-6 py-4">
            <p className="text-xs text-espresso/80">
              {remaining > 0 ? (
                <>
                  You’re <span className="font-medium text-espresso">{formatPrice(remaining)}</span> away from complimentary shipping
                </>
              ) : (
                'You’ve unlocked complimentary shipping'
              )}
            </p>
            <div className="mt-3 h-px bg-espresso/10">
              <motion.div className="h-px bg-champagne" initial={false} animate={{ width: `${progress}%` }} transition={{ duration: 0.6 }} />
            </div>
          </div>

          <ul className="flex-1 divide-y divide-champagne/30 overflow-y-auto px-6">
            <AnimatePresence initial={false}>
              {cart.map((line) => (
                <motion.li
                  key={line.key}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, height: 0 }}
                  className="flex gap-4 py-5"
                >
                  <Link to={`/product/${encodeURIComponent(line.product.id)}`} onClick={close} className="w-20 shrink-0 sm:w-24">
                    <ProductImage sources={line.product.images?.[0] || []} alt={line.product.name || ''} className={`aspect-[3/4] ${stockOf(line).soldOut ? 'opacity-50 grayscale-[35%]' : ''}`} />
                  </Link>
                  <div className="flex min-w-0 flex-1 flex-col">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        {line.product.brand && <p className="label text-[0.625rem] text-espresso/70">{line.product.brand}</p>}
                        <p className="mt-1 line-clamp-2 text-sm leading-snug">{line.product.name}</p>
                        {line.size && <p className="mt-1 text-xs text-espresso/70">Size: {line.size}</p>}
                        {stockOf(line).note && (
                          <p className={`mt-1.5 flex items-center gap-1.5 text-xs ${stockOf(line).soldOut ? 'font-medium text-espresso' : 'text-espresso/80'}`}>
                            <span className={`inline-block h-1.5 w-1.5 rounded-full ${stockOf(line).soldOut ? 'bg-espresso/60' : 'bg-champagne'}`} aria-hidden />
                            {stockOf(line).note}
                          </p>
                        )}
                      </div>
                      <button type="button" onClick={() => removeFromCart(line.key)} aria-label={`Remove ${line.product.name}`} className="-m-2 p-2 text-espresso/70 hover:text-espresso">
                        <X size={15} strokeWidth={1.3} />
                      </button>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-3">
                      <div className="flex items-center border border-espresso/20">
                        <button type="button" onClick={() => updateQuantity(line.key, line.quantity - 1)} aria-label="Decrease quantity" className="flex h-9 w-9 items-center justify-center">
                          <Minus size={13} strokeWidth={1.3} />
                        </button>
                        <span className="w-6 text-center text-sm tabular-nums" aria-live="polite">{line.quantity}</span>
                        <button type="button" onClick={() => updateQuantity(line.key, line.quantity + 1)} aria-label="Increase quantity" disabled={line.quantity >= 10} className="flex h-9 w-9 items-center justify-center disabled:opacity-30">
                          <Plus size={13} strokeWidth={1.3} />
                        </button>
                      </div>
                      <p className="text-sm font-medium tabular-nums">{formatPrice(line.product.price * line.quantity, line.product.currency)}</p>
                    </div>
                  </div>
                </motion.li>
              ))}
            </AnimatePresence>
          </ul>

          <div className="shrink-0 border-t border-champagne/40 px-6 py-6">
            <div className="flex items-baseline justify-between">
              <span className="label">Subtotal</span>
              <span className="font-serif text-2xl tabular-nums">{formatPrice(subtotal)}</span>
            </div>
            <p className="mt-1 text-xs text-espresso/70">Shipping calculated at checkout.</p>
            {soldOutCount > 0 && (
              <p className="mt-4 border-l-2 border-champagne pl-3 text-xs" role="alert">
                {soldOutCount === 1 ? 'One piece in your bag is' : `${soldOutCount} pieces in your bag are`} out of stock. Remove {soldOutCount === 1 ? 'it' : 'them'} to check out.
              </p>
            )}
            <button
              type="button"
              disabled={soldOutCount > 0}
              onClick={() => {
                close()
                navigate('/checkout')
              }}
              className="btn-primary mt-5 w-full"
            >
              Checkout
            </button>
            <p className="mt-3 text-center text-xs text-espresso/70">Final prices are confirmed at checkout. Pay by UPI, card or net banking.</p>
          </div>
        </>
      )}
    </Drawer>
  )
}
