import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { AdminAuthProvider, useAdminAuth } from './AdminAuth'
import AdminLayout from './AdminLayout'
import Login from './pages/Login'
import { FeedbackProvider, Spinner } from './ui'

const Dashboard = lazy(() => import('./pages/Dashboard'))
const Products = lazy(() => import('./pages/Products'))
const ProductEdit = lazy(() => import('./pages/ProductEdit'))
const Orders = lazy(() => import('./pages/Orders'))
const OrderDetail = lazy(() => import('./pages/OrderDetail'))
const Customers = lazy(() => import('./pages/Customers'))
const CustomerDetail = lazy(() => import('./pages/CustomerDetail'))
const Coupons = lazy(() => import('./pages/Coupons'))
const Settings = lazy(() => import('./pages/Settings'))

const page = (C) => (
  <Suspense fallback={<Spinner />}>
    <C />
  </Suspense>
)

function Gate() {
  const { admin, ready } = useAdminAuth()
  if (!ready) return <Spinner className="min-h-screen" label="Checking your session" />
  if (!admin) return <Login />
  return (
    <Routes>
      <Route element={<AdminLayout />}>
        <Route index element={page(Dashboard)} />
        <Route path="products" element={page(Products)} />
        <Route path="products/new" element={page(ProductEdit)} />
        <Route path="products/:id" element={page(ProductEdit)} />
        <Route path="orders" element={page(Orders)} />
        <Route path="orders/:id" element={page(OrderDetail)} />
        <Route path="customers" element={page(Customers)} />
        <Route path="customers/:id" element={page(CustomerDetail)} />
        <Route path="coupons" element={page(Coupons)} />
        <Route path="settings" element={page(Settings)} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Route>
    </Routes>
  )
}

/** /admin/*: the store admin panel. Loaded only when visited; never indexed. */
export default function AdminApp() {
  useEffect(() => {
    const meta = document.createElement('meta')
    meta.name = 'robots'
    meta.content = 'noindex, nofollow'
    document.head.appendChild(meta)
    const prev = document.title
    document.title = 'Admin | Ivana’s Store'
    return () => {
      meta.remove()
      document.title = prev
    }
  }, [])
  return (
    <AdminAuthProvider>
      <FeedbackProvider>
        <Gate />
      </FeedbackProvider>
    </AdminAuthProvider>
  )
}
