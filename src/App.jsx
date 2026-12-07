import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import Layout from './components/layout/Layout'
import Home from './pages/Home'

const Shop = lazy(() => import('./pages/Shop'))
const Product = lazy(() => import('./pages/Product'))
const Collections = lazy(() => import('./pages/Collections'))
const Wishlist = lazy(() => import('./pages/Wishlist'))
const Account = lazy(() => import('./pages/Account'))
const InfoPage = lazy(() => import('./pages/InfoPage'))
const NotFound = lazy(() => import('./pages/NotFound'))
const Login = lazy(() => import('./pages/Login'))
const Checkout = lazy(() => import('./pages/Checkout'))
const Order = lazy(() => import('./pages/Order'))
const AdminApp = lazy(() => import('./admin/AdminApp'))

const page = (Component) => (
  <Suspense fallback={<div className="min-h-[60vh]" aria-busy="true" />}>
    <Component />
  </Suspense>
)

export default function App() {
  return (
    <Routes>
      <Route path="admin/*" element={<Suspense fallback={<div className="min-h-screen" aria-busy="true" />}><AdminApp /></Suspense>} />
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="shop" element={page(Shop)} />
        <Route path="product/:id" element={page(Product)} />
        <Route path="collections" element={page(Collections)} />
        <Route path="wishlist" element={page(Wishlist)} />
        <Route path="account" element={page(Account)} />
        <Route path="account/orders/:id" element={page(Order)} />
        <Route path="login" element={page(Login)} />
        <Route path="checkout" element={page(Checkout)} />
        <Route path="checkout/return" element={page(Order)} />
        <Route path="pages/:slug" element={page(InfoPage)} />
        <Route path="*" element={page(NotFound)} />
      </Route>
    </Routes>
  )
}
