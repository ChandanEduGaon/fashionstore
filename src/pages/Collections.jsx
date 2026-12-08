import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import Sketch from '../components/ui/Sketch'
import Reveal from '../components/ui/Reveal'
import { EmptyState } from '../components/ui/States'
import { categoryPath, useCategoriesState } from '../lib/categories'
import { useSeo } from '../hooks/useSeo'
import { COLLECTIONS_SEO } from '../lib/seoContent'
import { collectionLd } from '../lib/seo'

export default function Collections() {
  useSeo({
    title: COLLECTIONS_SEO.title,
    description: COLLECTIONS_SEO.description,
    path: '/collections',
    jsonLd: collectionLd('Categories', '/collections', COLLECTIONS_SEO.description),
  })
  const { list: categories, loaded } = useCategoriesState()
  return (
    <div className="pb-24">
      <header className="container-luxe pt-12 pb-14 text-center lg:pt-16 lg:pb-20">
        <h1 className="font-serif text-5xl leading-none sm:text-6xl lg:text-7xl">
          Shop by <em className="italic">type.</em>
        </h1>
        <p className="mx-auto mt-5 max-w-md text-[0.9375rem] leading-relaxed text-espresso/75">
          {COLLECTIONS_SEO.intro}
        </p>
      </header>

      <div className="container-luxe space-y-20 lg:space-y-28">
        {loaded && categories.length === 0 && (
          <EmptyState title="Categories are on the way" message="We’re adding products right now. In the meantime, browse everything in the store." action={{ label: 'Browse all products', to: '/shop' }} />
        )}
        {categories.map((c, i) => (
          <Reveal key={c.slug}>
            <Link to={categoryPath(c.slug)} className="group grid items-center gap-8 md:grid-cols-12 md:gap-12">
              <div className={`flex aspect-[4/5] items-center justify-center sm:aspect-[16/11] md:col-span-7 ${i % 2 ? 'md:order-2 md:col-start-6' : ''}`}>
                <Sketch scene={c.art} className="h-full w-full transition-transform duration-[1.6s] ease-luxe group-hover:scale-105" />
              </div>
              <div className={`md:col-span-4 ${i % 2 ? 'md:order-1 md:col-start-1' : 'md:col-start-9'}`}>
                <p className="label text-espresso/70 tabular-nums">{String(i + 1).padStart(2, '0')} / {String(categories.length).padStart(2, '0')}</p>
                <h2 className="mt-3 font-serif text-5xl leading-none lg:text-6xl">{c.title}</h2>
                {c.blurb && <p className="mt-4 text-[0.9375rem] text-espresso/75">{c.blurb}</p>}
                <span className="label link-underline mt-8 inline-flex items-center gap-3">
                  Shop {c.title} <ArrowRight size={14} strokeWidth={1.3} aria-hidden />
                </span>
              </div>
            </Link>
          </Reveal>
        ))}
      </div>
    </div>
  )
}
