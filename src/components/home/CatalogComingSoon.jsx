import Reveal from '../ui/Reveal'
import EditorialImage from '../ui/EditorialImage'
import { MEDIA } from '../../lib/media'

/** Shown on the home page when the product catalogue is empty. */
export default function CatalogComingSoon() {
  return (
    <section className="py-20 lg:py-28" aria-labelledby="arriving-title">
      <div className="container-luxe">
        <div className="grid items-center gap-10 border-y border-champagne/50 py-14 md:grid-cols-12 md:gap-12 lg:py-20">
          <Reveal className="md:col-span-5 md:col-start-2">
            <EditorialImage id={MEDIA.coords} alt="A woman in a white set on a staircase" sizes="(min-width: 768px) 40vw, 100vw" className="aspect-[4/5]" />
          </Reveal>
          <Reveal delay={0.15} className="md:col-span-5">
            <p className="label flex items-center gap-3 text-espresso/70">
              <span className="h-px w-8 bg-champagne" aria-hidden /> New Releases
            </p>
            <h2 id="arriving-title" className="mt-5 font-serif text-[2.5rem] leading-[1.02] sm:text-5xl lg:text-6xl">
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
