import { useRef } from 'react'
import { Link } from 'react-router-dom'
import { motion, useScroll, useTransform } from 'framer-motion'
import EditorialImage from '../ui/EditorialImage'
import Reveal from '../ui/Reveal'
import { MEDIA } from '../../lib/media'

export default function FeaturedCollection() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], ['-12%', '0%'])

  return (
    <section ref={ref} className="py-20 lg:py-28" aria-labelledby="featured-title">
      <div className="container-luxe grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
        <Reveal className="relative overflow-hidden lg:col-span-7" y={0}>
          <div className="aspect-[4/5] overflow-hidden sm:aspect-[16/11] lg:aspect-[6/7]">
            <motion.div style={{ y }} className="h-[114%]">
              <EditorialImage
                id={MEDIA.featured}
                alt="A woman in a relaxed ivory shirt and sunglasses"
                sizes="(min-width: 1024px) 58vw, 100vw"
                className="h-full w-full"
                imgClassName="object-[50%_30%]"
              />
            </motion.div>
          </div>
        </Reveal>

        <div className="lg:col-span-5">
          <Reveal>
            <p className="label flex items-center gap-3 text-espresso/70">
              <span className="h-px w-8 bg-champagne" aria-hidden /> The Featured Collection
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 id="featured-title" className="mt-6 font-serif text-[2.75rem] leading-[1] sm:text-6xl lg:text-[4.5rem]">
              Effortless Elegance, <em className="italic">Everyday.</em>
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-7 max-w-md text-[0.9375rem] leading-relaxed text-espresso/75">
              Relaxed tailoring, soft shirting and easy layers in a palette of ivory and warm neutrals. Pieces designed to be reached for again and again — and never feel ordinary.
            </p>
          </Reveal>
          <Reveal delay={0.3} className="mt-10 flex flex-wrap items-center gap-8">
            <Link to="/shop?view=new" className="btn-primary">
              Discover the collection
            </Link>
            <Link to="/collections" className="label link-underline">
              All collections
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
