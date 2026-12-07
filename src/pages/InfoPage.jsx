import { Link, Navigate, useParams } from 'react-router-dom'
import Reveal from '../components/ui/Reveal'
import NotFound from './NotFound'
import { PAGES, PAGE_REDIRECTS } from '../lib/pages'
import { useDocumentTitle } from '../hooks/useDocumentTitle'

const NAV = [
  ['about', 'Our Story'],
  ['contact', 'Contact Us'],
  ['shipping-policy', 'Shipping & Delivery'],
  ['refund-policy', 'Refund & Cancellation'],
  ['privacy', 'Privacy Policy'],
  ['terms', 'Terms & Conditions'],
]

function Body({ body }) {
  const blocks = Array.isArray(body) ? body : [body]
  return (
    <div className="mt-3 max-w-prose space-y-3 text-[0.9375rem] leading-relaxed text-espresso/80">
      {blocks.map((b, i) =>
        Array.isArray(b) ? (
          <ul key={i} className="list-disc space-y-1.5 pl-5 marker:text-champagne">
            {b.map((item) => <li key={item}>{item}</li>)}
          </ul>
        ) : (
          <p key={i}>{b}</p>
        ),
      )}
    </div>
  )
}

export default function InfoPage() {
  const { slug } = useParams()
  const page = PAGES[slug]
  useDocumentTitle(page?.title ?? 'Page not found')
  if (PAGE_REDIRECTS[slug]) return <Navigate to={`/pages/${PAGE_REDIRECTS[slug]}`} replace />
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
          {page.updated && <p className="mt-4 text-xs text-espresso/60">Last updated: {page.updated}</p>}
          <p className="mt-6 font-serif text-2xl leading-snug text-espresso/85">{page.intro}</p>

          {page.details && (
            <dl className="mt-10 grid gap-6 border border-champagne/50 p-6 sm:grid-cols-2 sm:p-8">
              {page.details.map(([label, value, href]) => (
                <div key={label} className="min-w-0">
                  <dt className="label text-espresso/70">{label}</dt>
                  <dd className="mt-2 break-words text-[0.9375rem] text-espresso">
                    {href ? (
                      <a href={href} className="underline decoration-champagne underline-offset-4 hover:text-espresso/80">{value}</a>
                    ) : (
                      value
                    )}
                  </dd>
                </div>
              ))}
            </dl>
          )}

          <div className="mt-12 space-y-10 border-t border-champagne/50 pt-10">
            {page.sections.map(([h, body]) => (
              <section key={h}>
                <h2 className="label">{h}</h2>
                <Body body={body} />
              </section>
            ))}
          </div>
        </Reveal>
      </article>
    </div>
  )
}
