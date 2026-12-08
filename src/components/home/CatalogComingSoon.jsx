import Reveal from '../ui/Reveal'
import Sketch from '../ui/Sketch'

/** Shown on the home page when the product catalogue is empty. */
export default function CatalogComingSoon() {
  return (
    <section className="py-20 lg:py-28" aria-labelledby="arriving-title">
      <div className="container-luxe">
        <div className="grid items-center gap-10 border-y border-champagne/50 py-14 md:grid-cols-12 md:gap-12 lg:py-20">
          <Reveal className="md:col-span-5 md:col-start-2">
            <Sketch scene="delivery" title="Hand-drawn box of new books on the way" className="mx-auto block h-auto w-full max-w-[440px]" />
          </Reveal>
          <Reveal delay={0.15} className="md:col-span-5">
            <h2 id="arriving-title" className="font-serif text-[2.5rem] leading-[1.02] sm:text-5xl lg:text-6xl">
              New titles <em className="italic">are on the way.</em>
            </h2>
            <p className="mt-6 max-w-md text-[0.9375rem] leading-relaxed text-espresso/75">
              We’re adding new ebooks and guides right now, and they’ll show up here as soon as they’re ready. Join the list and we’ll tell you first.
            </p>
            <a href="#newsletter" className="btn-primary mt-9">
              Be the first to know
            </a>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
