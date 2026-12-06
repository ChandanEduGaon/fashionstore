import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'

const StoreContext = createContext(null)

const CART_KEY = 'ivanas.cart.v1'
const WISHLIST_KEY = 'ivanas.wishlist.v1'

function readStorage(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

/**
 * Product ids change on every re-scrape and deleted products 404, so the cart
 * and wishlist store a snapshot of what the customer saw, not just the id.
 */
export function snapshot(product) {
  return {
    id: product.id,
    name: product.name,
    brand: product.brand,
    price: product.price,
    originalPrice: product.originalPrice,
    discount: product.discount,
    currency: product.currency,
    images: product.images?.slice(0, 1) ?? [],
  }
}

const lineKey = (id, size) => `${id}::${size || ''}`

export function StoreProvider({ children }) {
  const [cart, setCart] = useState(() => readStorage(CART_KEY))
  const [wishlist, setWishlist] = useState(() => readStorage(WISHLIST_KEY))
  const [cartOpen, setCartOpen] = useState(false)

  useEffect(() => {
    try {
      localStorage.setItem(CART_KEY, JSON.stringify(cart))
    } catch {
      /* storage unavailable */
    }
  }, [cart])

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_KEY, JSON.stringify(wishlist))
    } catch {
      /* storage unavailable */
    }
  }, [wishlist])

  const addToCart = useCallback((product, { size = null, quantity = 1, open = true } = {}) => {
    if (!product?.id || product.price == null) return
    const key = lineKey(product.id, size)
    setCart((lines) => {
      const existing = lines.find((l) => l.key === key)
      if (existing) {
        return lines.map((l) => (l.key === key ? { ...l, quantity: Math.min(10, l.quantity + quantity) } : l))
      }
      return [...lines, { key, size, quantity, product: snapshot(product) }]
    })
    if (open) setCartOpen(true)
  }, [])

  const updateQuantity = useCallback((key, quantity) => {
    setCart((lines) =>
      quantity <= 0 ? lines.filter((l) => l.key !== key) : lines.map((l) => (l.key === key ? { ...l, quantity: Math.min(10, quantity) } : l)),
    )
  }, [])

  const removeFromCart = useCallback((key) => setCart((lines) => lines.filter((l) => l.key !== key)), [])
  const clearCart = useCallback(() => setCart([]), [])

  const isWishlisted = useCallback((id) => wishlist.some((p) => p.id === id), [wishlist])

  const toggleWishlist = useCallback((product) => {
    if (!product?.id) return
    setWishlist((list) =>
      list.some((p) => p.id === product.id) ? list.filter((p) => p.id !== product.id) : [snapshot(product), ...list],
    )
  }, [])

  const value = useMemo(() => {
    const count = cart.reduce((n, l) => n + l.quantity, 0)
    const subtotal = cart.reduce((n, l) => n + (l.product.price ?? 0) * l.quantity, 0)
    return {
      cart,
      cartCount: count,
      subtotal,
      cartOpen,
      setCartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      wishlist,
      isWishlisted,
      toggleWishlist,
    }
  }, [cart, cartOpen, addToCart, updateQuantity, removeFromCart, clearCart, wishlist, isWishlisted, toggleWishlist])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const ctx = useContext(StoreContext)
  if (!ctx) throw new Error('useStore must be used within StoreProvider')
  return ctx
}
