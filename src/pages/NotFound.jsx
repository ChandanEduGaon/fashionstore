import { Link } from 'react-router-dom'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

export default function NotFound() {
  useDocumentTitle('Page not found')
  return (
    <div className="container-luxe flex flex-col items-center pt-20 pb-32 text-center">
      <p className="font-serif text-[7rem] leading-none text-espresso/15 sm:text-[10rem]" aria-hidden>
        404
      </p>
      <h1 className="mt-4 font-serif text-4xl sm:text-5xl">This page has moved on</h1>
      <p className="mt-4 max-w-md text-[0.9375rem] text-espresso/75">We couldn’t find the page you’re looking for. Our library is still here, though.</p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link to="/" className="btn-primary">Return home</Link>
        <Link to="/shop" className="btn-outline">Browse all products</Link>
      </div>
    </div>
  )
}
