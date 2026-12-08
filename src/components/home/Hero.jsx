import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import HeroIllustration from './HeroIllustration'

const ease = [0.22, 1, 0.36, 1]
const rise = (delay) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1, delay, ease },
})

export default function Hero() {
  return (
    <section className="relative overflow-hidden" aria-labelledby="hero-title">
      <div className="container-luxe grid gap-10 pt-8 pb-16 sm:pt-12 lg:min-h-[calc(100svh-7rem)] lg:grid-cols-12 lg:items-center lg:gap-12 lg:pt-6 lg:pb-20">
        {/* Copy */}
        <div className="relative z-10 lg:col-span-5 lg:pr-4">
          <motion.h1
            id="hero-title"
            {...rise(0.1)}
            className="font-serif text-[3.25rem] leading-[0.95] font-normal tracking-[-0.01em] sm:text-7xl lg:text-[5.25rem] xl:text-[6rem]"
          >
            Learn something
            <br />
            <em className="font-normal italic">new</em> tonight.
          </motion.h1>
          <motion.p {...rise(0.35)} className="mt-7 max-w-sm text-[0.9375rem] leading-relaxed text-espresso/75">
            Ebooks, PDF guides, templates and printables, including step-by-step ebooks on how to make money online in 2027. Pay once, download straight away, and keep them on any device.
          </motion.p>
          <motion.div {...rise(0.5)} className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link to="/shop?view=new" className="btn-primary">
              Browse New Releases
            </Link>
            <Link to="/collections" className="btn-outline">
              Shop by Category
            </Link>
          </motion.div>
          <motion.dl {...rise(0.65)} className="mt-14 hidden grid-cols-3 gap-6 border-t border-champagne/50 pt-6 lg:grid">
            {[
              ['Ebooks', 'PDF & EPUB'],
              ['Guides', 'Step by step'],
              ['Templates', 'Ready to use'],
            ].map(([t, d]) => (
              <div key={t}>
                <dt className="font-serif text-xl">{t}</dt>
                <dd className="mt-1 text-xs text-espresso/70">{d}</dd>
              </div>
            ))}
          </motion.dl>
        </div>

        {/* Hand-drawn illustration */}
        <div className="relative lg:col-span-7">
          <div className="relative mx-auto aspect-[488/452] w-full max-w-[640px] lg:mr-0">
            <HeroIllustration className="h-full w-full" />
          </div>
          <motion.p
            {...rise(1)}
            className="label mt-4 flex items-center justify-between text-[0.625rem] text-espresso/70 sm:ml-[12%] lg:ml-[14%]"
          >
            <span>Pay once · Download instantly</span>
            <span>PDF · EPUB · ZIP</span>
          </motion.p>
        </div>
      </div>
    </section>
  )
}
