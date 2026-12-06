import { Link, useParams } from 'react-router-dom'
import Reveal from '../components/ui/Reveal'
import NotFound from './NotFound'
import { PAGES } from '../lib/pages'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const NAV = [
  ['about', 'Our Story'],
  ['contact', 'Contact Us'],
  ['shipping-returns', 'Shipping & Returns'],
  ['privacy', 'Privacy Policy'],
  ['terms', 'Terms & Conditions'],
]

export default function InfoPage() {
  const { slug } = useParams()
  const page = PAGES[slug]
  useDocumentTitle(page?.title ?? 'Page not found')
  if (!page) return <NotFound />

  return (
    <div className="container-luxe grid gap-12 pt-12 pb-28 lg:grid-cols-12 lg:pt-16">
      <aside className="min-w-0 lg:col-span-3">
        <nav aria-label="Information" className="no-scrollbar -mx-5 overflow-x-auto px-5 lg:sticky lg:top-32 lg:mx-0 lg:px-0">
          <ul className="flex gap-6 border-b border-champagne/40 lg:flex-col lg:gap-3 lg:border-0">
            {NAV.map(([s, label]) => (
              <li key={s} className="shrink-0">
                <Link
                  to={`/pages/${s}`}
                  aria-current={s === slug ? 'page' : undefined}
                  className={`flex min-h-11 items-center gap-3 text-sm transition-colors ${s === slug ? 'text-espresso' : 'text-espresso/70 hover:text-espresso'}`}
                >
                  <span className={`hidden h-px bg-champagne transition-all lg:block ${s === slug ? 'w-6' : 'w-0'}`} aria-hidden />
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </aside>
      <article className="min-w-0 lg:col-span-7 lg:col-start-5">
        <Reveal key={slug}>
          <p className="label text-espresso/70">{page.eyebrow}</p>
          <h1 className="mt-4 font-serif text-5xl leading-none sm:text-6xl">{page.title}</h1>
          <p className="mt-6 font-serif text-2xl leading-snug text-espresso/85">{page.intro}</p>
          <div className="mt-12 space-y-10 border-t border-champagne/50 pt-10">
            {page.sections.map(([h, body]) => (
              <section key={h}>
                <h2 className="label">{h}</h2>
                <p className="mt-3 max-w-prose text-[0.9375rem] leading-relaxed text-espresso/80">{body}</p>
              </section>
            ))}
          </div>
        </Reveal>
      </article>
    </div>
  )
}
