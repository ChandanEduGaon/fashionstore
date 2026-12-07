import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import EditorialImage from '../ui/EditorialImage'
import SectionHeading from '../ui/SectionHeading'
import Reveal from '../ui/Reveal'
import { categoryPath, useCategories } from '../../lib/categories'

function CategoryTile({ category, index, featured = false, className = '' }) {
  return (
    <Reveal delay={index * 0.08} className={className}>
      <Link to={categoryPath(category.slug)} className={`group ${featured ? "flex h-full flex-col" : "block"}`}>
        <div className={featured ? "relative min-h-[28rem] flex-1 overflow-hidden" : "aspect-[4/5] overflow-hidden"}>
          <EditorialImage
            id={category.image}
            alt={category.title}
            sizes={featured ? '(min-width: 1024px) 40vw, 75vw' : '(min-width: 1024px) 25vw, 75vw'}
            className={featured ? "absolute inset-0" : "h-full w-full"}
            imgClassName="transition-transform duration-[1.6s] ease-luxe group-hover:scale-105"
          />
        </div>
        <div className="mt-4 flex items-start justify-between gap-4">
          <div>
            <p className="label text-[0.625rem] text-espresso/70 tabular-nums">{String(index + 1).padStart(2, '0')}</p>
            <h3 className={`mt-1 font-serif leading-none ${featured ? 'text-4xl' : 'text-[1.75rem]'}`}>{category.title}</h3>
            {category.blurb && <p className="mt-2 text-xs text-espresso/70">{category.blurb}</p>}
          </div>
          <span className="mt-5 flex h-10 w-10 shrink-0 items-center justify-center border border-champagne transition-colors duration-500 group-hover:border-espresso group-hover:bg-espresso group-hover:text-ivory">
            <ArrowUpRight size={16} strokeWidth={1.3} aria-hidden />
          </span>
        </div>
      </Link>
    </Reveal>
  )
}

export default function CategoryShowcase() {
  // The five largest categories; the rest are one click away on /collections.
  const shown = [...useCategories()].sort((a, b) => (b.count ?? 0) - (a.count ?? 0)).slice(0, 5)
  if (!shown.length) return null
  const [first, ...rest] = shown
  return (
    <section className="py-20 lg:py-28" aria-labelledby="categories-title" id="categories">
      <div className="container-luxe">
        <SectionHeading eyebrow="Shop by category" title={<span id="categories-title">What are you looking for?</span>} action={{ label: 'View all', to: '/collections' }} />
      </div>

      {/* Mobile & tablet: swipeable rail */}
      <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-5 px-5 sm:scroll-px-8 sm:px-8 lg:hidden">
        {shown.map((c, i) => (
          <CategoryTile key={c.slug} category={c} index={i} className="w-[72%] shrink-0 snap-start sm:w-[42%]" />
        ))}
      </div>

      {/* Desktop: asymmetric editorial grid */}
      <div className="container-luxe hidden lg:grid lg:grid-cols-12 lg:gap-x-6 lg:gap-y-12">
        <CategoryTile category={first} index={0} featured className="col-span-6 row-span-2 flex flex-col [&>a]:flex-1" />
        {rest.map((c, i) => (
          <CategoryTile key={c.slug} category={c} index={i + 1} className={`col-span-3 ${i % 2 === 1 ? "mt-16" : ""}`} />
        ))}
      </div>
    </section>
  )
}
