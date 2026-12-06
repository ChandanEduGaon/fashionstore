import { Outlet, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'
import AnnouncementBar from './AnnouncementBar'
import Header from './Header'
import Footer from './Footer'
import CartDrawer from './CartDrawer'
import ScrollManager from './ScrollManager'

export default function Layout() {
  const { pathname } = useLocation()
  return (
    <div className="flex min-h-svh flex-col">
      <a href="#main" className="label sr-only z-50 bg-espresso px-4 py-3 text-ivory focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      <ScrollManager />
      <AnnouncementBar />
      <Header />
      <motion.main
        key={pathname}
        id="main"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="flex-1"
      >
        <Outlet />
      </motion.main>
      <Footer />
      <CartDrawer />
    </div>
  )
}
