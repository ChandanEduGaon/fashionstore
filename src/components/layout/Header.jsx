import { useCallback, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react'
import Logo from '../ui/Logo'
import Drawer from './Drawer'
import SearchOverlay from './SearchOverlay'
import { NAV_LINKS } from '../../lib/nav'
import { categoryPath, useCategories } from '../../lib/categories'
import { useStore } from '../../context/StoreContext'

function useIsActive() {
  const { pathname, search } = useLocation()
  return (to) => {
    const [path, query = ''] = to.split('?')
    if (path !== pathname) return false
    const want = new URLSearchParams(query)
    const have = new URLSearchParams(search)
    if (!query) return !have.get('view') && !have.get('category') && !have.get('q')
    return [...want].every(([k, v]) => have.get(k) === v)
  }
}

function IconButton({ label, onClick, to, children, badge, className = '' }) {
  const classes = `relative flex h-11 w-11 items-center justify-center text-espresso transition-opacity hover:opacity-60 ${className}`
  const content = (
    <>
      {children}
      {badge > 0 && (
        <span className="absolute top-1.5 right-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-espresso px-1 text-[0.5625rem] font-medium text-ivory tabular-nums">
          {badge}
        </span>
      )}
    </>
  )
  return to ? (
    <Link to={to} aria-label={label} className={classes}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={onClick} aria-label={label} className={classes}>
      {content}
    </button>
  )
}

export default function Header() {
  const { cartCount, setCartOpen, wishlist } = useStore()
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const isActive = useIsActive()
  const { scrollY } = useScroll()

  // Subtle sticky behaviour: tuck away on scroll down, return on scroll up.
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    setScrolled(y > 8)
    setHidden(y > 240 && y > prev)
  })

  const closeMenu = useCallback(() => setMenuOpen(false), [])
  const categories = useCategories()
  const closeSearch = useCallback(() => setSearchOpen(false), [])
  const iconProps = { size: 19, strokeWidth: 1.3 }

  return (
    <>
      <motion.header
        animate={{ y: hidden && !menuOpen ? '-100%' : '0%' }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className={`sticky top-0 z-40 bg-ivory/95 backdrop-blur-md transition-[border-color] duration-500 ${
          scrolled ? 'border-b border-champagne/40' : 'border-b border-transparent'
        }`}
      >
        <div className="container-luxe flex h-16 items-center justify-between gap-6 lg:h-20">
          {/* Branding */}
          <Logo className="h-9 sm:h-11" />

          {/* Navigation and actions */}
          <div className="-mr-3 flex items-center">
            <nav aria-label="Primary" className="mr-4 hidden lg:block xl:mr-6">
              <ul className="flex items-center gap-6 xl:gap-9">
                {NAV_LINKS.map((link) => {
                  const active = isActive(link.to)
                  return (
                    <li key={link.label} className="relative">
                      <Link to={link.to} className="label link-underline py-1 whitespace-nowrap text-espresso" aria-current={active ? 'page' : undefined}>
                        {link.label}
                      </Link>
                      {active && (
                        <motion.span layoutId="nav-active" className="absolute -bottom-1 left-0 h-px w-full bg-champagne" transition={{ duration: 0.4 }} />
                      )}
                    </li>
                  )
                })}
              </ul>
            </nav>
            <span className="mr-2 hidden h-5 w-px bg-champagne/60 lg:block" aria-hidden />
            <IconButton label="Search" onClick={() => setSearchOpen(true)}>
              <Search {...iconProps} />
            </IconButton>
            <IconButton label="Account" to="/account" className="hidden sm:flex">
              <User {...iconProps} />
            </IconButton>
            <IconButton label={`Wishlist (${wishlist.length})`} to="/wishlist" badge={wishlist.length}>
              <Heart {...iconProps} />
            </IconButton>
            <IconButton label={`Shopping bag (${cartCount} items)`} onClick={() => setCartOpen(true)} badge={cartCount}>
              <ShoppingBag {...iconProps} />
            </IconButton>
            <IconButton label="Open menu" onClick={() => setMenuOpen(true)} className="lg:hidden">
              <Menu {...iconProps} />
            </IconButton>
          </div>
        </div>
      </motion.header>

      {/* Mobile navigation drawer */}
      <Drawer open={menuOpen} onClose={closeMenu} side="right" label="Menu">
        <div className="flex h-16 items-center justify-between border-b border-champagne/40 px-5">
          <Logo onClick={closeMenu} className="h-8" />
          <button type="button" onClick={closeMenu} aria-label="Close menu" className="-mr-2 p-2">
            <X size={20} strokeWidth={1.25} />
          </button>
        </div>
        <nav aria-label="Mobile" className="flex-1 overflow-y-auto px-5 py-8">
          <ul className="space-y-1">
            {NAV_LINKS.map((link, i) => (
              <motion.li
                key={link.label}
                initial={{ opacity: 0, x: -12 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.15 + i * 0.05, duration: 0.5 }}
              >
                <Link
                  to={link.to}
                  onClick={closeMenu}
                  className={`flex min-h-12 items-center justify-between font-serif text-[1.75rem] ${isActive(link.to) ? 'text-espresso' : 'text-espresso/80'}`}
                >
                  {link.label}
                  {isActive(link.to) && <span className="h-px w-8 bg-champagne" aria-hidden />}
                </Link>
              </motion.li>
            ))}
          </ul>
          {categories.length > 0 && (
            <div className="mt-10 border-t border-champagne/40 pt-8">
              <p className="label mb-4 text-espresso/70">Shop by category</p>
              <ul className="grid grid-cols-2 gap-y-3">
                {categories.map((c) => (
                  <li key={c.slug}>
                    <Link to={categoryPath(c.slug)} onClick={closeMenu} className="text-sm">
                      {c.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </nav>
        <div className="grid grid-cols-2 border-t border-champagne/40">
          <Link to="/account" onClick={closeMenu} className="label flex min-h-14 items-center justify-center gap-2 border-r border-champagne/40">
            <User size={16} strokeWidth={1.3} /> Account
          </Link>
          <Link to="/wishlist" onClick={closeMenu} className="label flex min-h-14 items-center justify-center gap-2">
            <Heart size={16} strokeWidth={1.3} /> Wishlist
          </Link>
        </div>
      </Drawer>

      <SearchOverlay open={searchOpen} onClose={closeSearch} />
    </>
  )
}
