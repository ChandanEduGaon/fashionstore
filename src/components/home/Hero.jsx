import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import { useRef } from 'react'
import EditorialImage from '../ui/EditorialImage'
import { MEDIA } from '../../lib/media'

const ease = [0.22, 1, 0.36, 1]
const rise = (delay) => ({
  initial: { opacity: 0, y: 28 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 1, delay, ease },
})

export default function Hero() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const imageY = useTransform(scrollYProgress, [0, 1], ['-7%', '0%'])

  return (
    <section ref={ref} className="relative overflow-hidden" aria-labelledby="hero-title">
      <div className="container-luxe grid gap-10 pt-8 pb-16 sm:pt-12 lg:min-h-[calc(100svh-7.5rem)] lg:grid-cols-12 lg:items-center lg:gap-12 lg:pt-6 lg:pb-20">
        {/* Copy */}
        <div className="relative z-10 lg:col-span-5 lg:pr-4">
          <motion.p {...rise(0.1)} className="label flex items-center gap-3 text-espresso/70">
            <span className="h-px w-10 bg-champagne" aria-hidden />
            The Winter Edit · 2026
          </motion.p>
          <motion.h1
            id="hero-title"
            {...rise(0.2)}
            className="mt-6 font-serif text-[3.25rem] leading-[0.95] font-normal tracking-[-0.01em] sm:text-7xl lg:text-[5.25rem] xl:text-[6rem]"
          >
            Quiet confidence,
            <br />
            <em className="font-normal italic">beautifully</em> worn.
          </motion.h1>
          <motion.p {...rise(0.35)} className="mt-7 max-w-sm text-[0.9375rem] leading-relaxed text-espresso/75">
            Fluid dresses, refined separates and heritage silhouettes — an edit of pieces made to move with you, from first light to late evening.
          </motion.p>
          <motion.div {...rise(0.5)} className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link to="/shop?view=new" className="btn-primary">
              Shop New Arrivals
            </Link>
            <Link to="/collections" className="btn-outline">
              Explore Collections
            </Link>
          </motion.div>
          <motion.dl {...rise(0.65)} className="mt-14 hidden grid-cols-3 gap-6 border-t border-champagne/50 pt-6 lg:grid">
            {[
              ['Dresses', 'Fluid forms'],
              ['Ethnic', 'Heritage edit'],
              ['Co-ords', 'Matched sets'],
            ].map(([t, d]) => (
              <div key={t}>
                <dt className="font-serif text-xl">{t}</dt>
                <dd className="mt-1 text-xs text-espresso/70">{d}</dd>
              </div>
            ))}
          </motion.dl>
        </div>

        {/* Image composition */}
        <div className="relative lg:col-span-7">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.2, delay: 0.5 }}
            className="absolute -top-4 -right-4 hidden h-[88%] w-[72%] border border-champagne/70 sm:block lg:-top-6 lg:-right-6"
            aria-hidden
          />
          <motion.div
            initial={{ clipPath: 'inset(100% 0 0 0)' }}
            animate={{ clipPath: 'inset(0% 0 0 0)' }}
            transition={{ duration: 1.4, delay: 0.15, ease }}
            className="relative ml-auto aspect-[4/5] w-full overflow-hidden sm:w-[88%] lg:aspect-[5/6] lg:w-[86%]"
          >
            <motion.div style={{ y: imageY }} className="h-[108%] w-full">
              <motion.div initial={{ scale: 1.12 }} animate={{ scale: 1 }} transition={{ duration: 2.2, ease }} className="h-full w-full">
                <EditorialImage
                  id={MEDIA.hero}
                  alt="A woman in a tailored ivory blazer"
                  priority
                  sizes="(min-width: 1024px) 50vw, 100vw"
                  className="h-full w-full"
                  imgClassName="object-[50%_25%]"
                />
              </motion.div>
            </motion.div>
          </motion.div>
          <motion.p
            {...rise(1)}
            className="label mt-4 flex items-center justify-between text-[0.625rem] text-espresso/70 sm:ml-[12%] lg:ml-[14%]"
          >
            <span>Look 01 — The Ivory Blazer</span>
            <span className="tabular-nums">01 / 05</span>
          </motion.p>
        </div>
      </div>
    </section>
  )
}
