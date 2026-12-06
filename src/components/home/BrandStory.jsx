import { Link } from 'react-router-dom'
import EditorialImage from '../ui/EditorialImage'
import Reveal from '../ui/Reveal'
import { MEDIA } from '../../lib/media'

const PILLARS = [
  { title: 'Good fabric', text: 'We pick fabrics that feel soft on the skin and still look good after many washes.' },
  { title: 'A fit you’ll like', text: 'Flattering shapes that are easy to wear all day long.' },
  { title: 'Traditional and modern', text: 'Handwork and embroidery next to clean, modern cuts. Wear whatever suits the day.' },
]

export default function BrandStory() {
  return (
    <section className="bg-espresso text-ivory" aria-labelledby="story-title">
      <div className="container-luxe grid gap-12 py-20 lg:grid-cols-12 lg:gap-16 lg:py-28">
        <div className="order-2 lg:order-1 lg:col-span-6 lg:self-center">
          <Reveal>
            <p className="label flex items-center gap-3 text-champagne">
              <span className="h-px w-8 bg-champagne" aria-hidden /> Our Story
            </p>
          </Reveal>
          <Reveal delay={0.1}>
            <h2 id="story-title" className="mt-6 font-serif text-[2.5rem] leading-[1.05] sm:text-5xl lg:text-[3.75rem]">
              Dressing women for the lives they <em className="italic text-champagne">actually</em> live.
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-7 max-w-lg text-[0.9375rem] leading-relaxed text-ivory/75">
              Ivana’s Store started with a simple thought: nice clothes shouldn’t sit in the cupboard waiting for a special day. We look for pieces you’ll actually wear, like the dress you put on for a normal Tuesday or the kurta you wear to every family function, and we bring them together in one place.
            </p>
          </Reveal>
          <dl className="mt-12 grid gap-8 border-t border-ivory/15 pt-10 sm:grid-cols-3">
            {PILLARS.map((p, i) => (
              <Reveal key={p.title} delay={0.1 * i}>
                <dt className="font-serif text-xl text-ivory">{p.title}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-ivory/65">{p.text}</dd>
              </Reveal>
            ))}
          </dl>
          <Reveal delay={0.3}>
            <Link to="/pages/about" className="btn-ghost-light mt-12">
              Read our story
            </Link>
          </Reveal>
        </div>
        <Reveal className="order-1 lg:order-2 lg:col-span-5 lg:col-start-8">
          <div className="relative">
            <EditorialImage id={MEDIA.story} alt="Neutral knitwear hanging on a rail" sizes="(min-width: 1024px) 40vw, 100vw" className="aspect-[4/5]" />
            <span className="absolute -bottom-4 -left-4 hidden h-24 w-24 border-b border-l border-champagne sm:block" aria-hidden />
          </div>
        </Reveal>
      </div>
    </section>
  )
}
