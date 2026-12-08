import { Link } from 'react-router-dom'
import Reveal from '../ui/Reveal'
import Sketch from '../ui/Sketch'

export default function FeaturedCollection() {
  return (
    <section className="py-16 lg:py-20" aria-labelledby="featured-title">
      <div className="container-luxe grid items-center gap-10 lg:grid-cols-12 lg:gap-16">
        <Reveal className="lg:col-span-7" y={0}>
          <Sketch scene="devices" title="Hand-drawn laptop, tablet and phone showing the same ebook" className="mx-auto block h-auto w-full max-w-[520px]" />
        </Reveal>

        <div className="lg:col-span-5">
          <Reveal>
            <h2 id="featured-title" className="font-serif text-[2.75rem] leading-[1] sm:text-6xl lg:text-[4.5rem]">
              Download now, <em className="italic">read anywhere.</em>
            </h2>
          </Reveal>
          <Reveal delay={0.2}>
            <p className="mt-7 max-w-md text-[0.9375rem] leading-relaxed text-espresso/75">
              Every purchase is ready to download the moment you pay, and stays in My Account so you can come back to it. Open your files on your phone, tablet or laptop, or print them at home.
            </p>
          </Reveal>
          <Reveal delay={0.3} className="mt-10 flex flex-wrap items-center gap-8">
            <Link to="/shop?view=new" className="btn-primary">
              See what’s new
            </Link>
            <Link to="/collections" className="label link-underline">
              All categories
            </Link>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
