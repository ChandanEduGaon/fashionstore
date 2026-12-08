import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ExternalLink, LayoutDashboard, LogOut, Menu, Package, Settings, ShoppingBag, TicketPercent, Users, X } from 'lucide-react'
import { useAdminAuth } from './AdminAuth'
import { cx } from './ui'
import { LogoImage } from '../components/ui/Logo'

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/orders', label: 'Orders', icon: ShoppingBag },
  { to: '/admin/customers', label: 'Customers', icon: Users },
  { to: '/admin/coupons', label: 'Coupons', icon: TicketPercent },
]

function Brand() {
  return (
    <Link to="/admin" className="flex items-center gap-3 px-2">
      <LogoImage variant="icon" light className="h-8 self-center" alt="Ivana’s Store" />
      <span className="label rounded-full border border-champagne/50 px-2 py-0.5 text-[0.5625rem] text-champagne">Admin</span>
    </Link>
  )
}

function SideNav({ onNavigate }) {
  const { admin, logout } = useAdminAuth()
  const initial = (admin?.name || admin?.email || '?').trim()[0]?.toUpperCase()
  return (
    <div className="flex h-full flex-col bg-espresso px-4 py-6 text-ivory">
      <Brand />
      <nav aria-label="Admin" className="mt-10 flex-1">
        <p className="label mb-3 px-3 text-[0.5625rem] text-ivory/40">Manage</p>
        <ul className="space-y-1">
          {NAV.map(({ to, label, icon: Icon, end }) => (
            <li key={to}>
              <NavLink
                to={to}
                end={end}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cx(
                    'group flex h-10 items-center gap-3 rounded-lg px-3 text-[0.8125rem] transition-colors',
                    isActive ? 'bg-ivory/[0.09] text-ivory' : 'text-ivory/60 hover:bg-ivory/[0.05] hover:text-ivory',
                  )
                }
              >
                {({ isActive }) => (
                  <>
                    <Icon size={16} strokeWidth={1.6} className={isActive ? 'text-champagne' : ''} aria-hidden />
                    {label}
                    {isActive && <span className="ml-auto h-1.5 w-1.5 rounded-full bg-champagne" aria-hidden />}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
        <p className="label mt-8 mb-3 px-3 text-[0.5625rem] text-ivory/40">Store</p>
        <ul className="space-y-1">
          <li>
            <NavLink
              to="/admin/settings"
              onClick={onNavigate}
              className={({ isActive }) => cx('flex h-10 items-center gap-3 rounded-lg px-3 text-[0.8125rem] transition-colors', isActive ? 'bg-ivory/[0.09] text-ivory' : 'text-ivory/60 hover:bg-ivory/[0.05] hover:text-ivory')}
            >
              <Settings size={16} strokeWidth={1.6} aria-hidden /> Settings
            </NavLink>
          </li>
          <li>
            <a href="/" target="_blank" rel="noopener" className="flex h-10 items-center gap-3 rounded-lg px-3 text-[0.8125rem] text-ivory/60 transition-colors hover:bg-ivory/[0.05] hover:text-ivory">
              <ExternalLink size={16} strokeWidth={1.6} aria-hidden /> View store
            </a>
          </li>
        </ul>
      </nav>
      <div className="mt-6 flex items-center gap-3 rounded-xl bg-ivory/[0.05] p-3">
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-champagne font-serif text-lg text-espresso">{initial}</span>
        <div className="min-w-0 flex-1">
          {admin?.name && <p className="truncate text-xs font-medium">{admin.name}</p>}
          <p className="truncate text-[0.6875rem] text-ivory/55">{admin?.email}</p>
        </div>
        <button type="button" onClick={logout} aria-label="Sign out" title="Sign out" className="rounded-lg p-2 text-ivory/60 transition-colors hover:bg-ivory/10 hover:text-ivory">
          <LogOut size={15} strokeWidth={1.6} />
        </button>
      </div>
    </div>
  )
}

export default function AdminLayout() {
  const [open, setOpen] = useState(false)
  const { pathname } = useLocation()
  useEffect(() => {
    setOpen(false)
  }, [pathname])
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])

  return (
    <div className="min-h-screen bg-espresso/[0.035]">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 lg:block">
        <SideNav />
      </aside>

      {/* Mobile top bar */}
      <div className="sticky top-0 z-30 flex h-14 items-center justify-between bg-espresso px-4 lg:hidden">
        <Brand />
        <button type="button" onClick={() => setOpen(true)} aria-label="Open menu" className="rounded-lg p-2 text-ivory">
          <Menu size={20} />
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.div className="fixed inset-0 z-50 lg:hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <div className="absolute inset-0 bg-espresso/50" onClick={() => setOpen(false)} aria-hidden />
            <motion.div className="absolute inset-y-0 left-0 w-72" initial={{ x: '-100%' }} animate={{ x: 0 }} exit={{ x: '-100%' }} transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}>
              <SideNav onNavigate={() => setOpen(false)} />
              <button type="button" onClick={() => setOpen(false)} aria-label="Close menu" className="absolute top-5 right-3 rounded-lg p-2 text-ivory/70">
                <X size={18} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <main className="lg:pl-64">
        <div className="mx-auto w-full max-w-[1280px] px-4 py-8 sm:px-8 lg:px-10 lg:py-10">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
