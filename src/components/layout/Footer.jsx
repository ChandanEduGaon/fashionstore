import { Link } from 'react-router-dom'
import Logo from '../ui/Logo'

const COLUMNS = [
  {
    title: 'Shop',
    links: [
      { label: 'New Releases', to: '/shop?view=new' },
      { label: 'All Products', to: '/shop' },
      { label: 'Featured', to: '/shop?view=featured' },
      { label: 'Categories', to: '/collections' },
      { label: 'Sale', to: '/shop?view=sale' },
    ],
  },
  {
    title: 'Customer Care',
    links: [
      { label: 'Contact Us', to: '/pages/contact' },
      { label: 'Shipping & Delivery Policy', to: '/pages/shipping-policy' },
      { label: 'Refund/Cancellation Policy', to: '/pages/refund-policy' },
      { label: 'My Account', to: '/account' },
    ],
  },
  {
    title: 'The House',
    links: [
      { label: 'Our Story', to: '/pages/about' },
      { label: 'My Downloads', to: '/account' },
      { label: 'Wishlist', to: '/wishlist' },
      { label: 'Privacy Policy', to: '/pages/privacy' },
      { label: 'Terms & Conditions', to: '/pages/terms' },
    ],
  },
]

const SOCIAL = [
  { label: 'Instagram', href: 'https://www.instagram.com/' },
  { label: 'Pinterest', href: 'https://www.pinterest.com/' },
  { label: 'Facebook', href: 'https://www.facebook.com/' },
]

export default function Footer() {
  return (
    <footer className="bg-espresso text-ivory">
      <div className="container-luxe grid gap-12 py-16 md:grid-cols-12 md:py-20">
        <div className="md:col-span-5">
          <Logo light className="h-12 sm:h-14" />
          <p className="mt-6 max-w-xs text-sm leading-relaxed text-ivory/75">
            Ebooks, PDF guides, templates and printables, including ebooks on how to make money online. Pay securely and download instantly.
          </p>
          <ul className="mt-8 flex gap-6">
            {SOCIAL.map((s) => (
              <li key={s.label}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="label link-underline text-[0.625rem] text-champagne">
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 md:col-span-7">
        {COLUMNS.map((col) => (
          <nav key={col.title} aria-label={col.title}>
            <h3 className="label mb-5 text-champagne">{col.title}</h3>
            <ul className="space-y-3">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link to={l.to} className="link-underline text-sm text-ivory/80 transition-colors hover:text-ivory">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        ))}
        </div>
      </div>
      <div className="border-t border-ivory/15">
        <div className="container-luxe flex flex-col gap-3 py-6 text-xs text-ivory/60 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} Ivana’s Store. All rights reserved.</p>
          <p className="label text-[0.625rem] text-champagne">Be updated with trends</p>
        </div>
      </div>
    </footer>
  )
}
