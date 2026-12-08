import { Link } from 'react-router-dom'
import Accordion from '../ui/Accordion'
import SectionHeading from '../ui/SectionHeading'
import Reveal from '../ui/Reveal'
import { HOME_SEO } from '../../lib/seoContent'

/**
 * What the store sells and the questions people search for, in plain visible text.
 * Search engines and AI assistants rank and quote visible copy; the same FAQ is in the page's JSON-LD.
 */
export default function HomeFaq() {
  return (
    <section className="container-luxe py-16 lg:py-24" aria-labelledby="faq-title">
      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        <div className="lg:col-span-5">
          <SectionHeading title={<span id="faq-title">{HOME_SEO.heading}</span>} />
          <Reveal className="-mt-4 space-y-4 text-[0.9375rem] leading-relaxed text-espresso/75 md:-mt-8">
            {HOME_SEO.intro.map((p) => <p key={p}>{p}</p>)}
            <Link to="/shop" className="label link-underline inline-block pt-4 text-espresso">Shop all ebooks</Link>
          </Reveal>
        </div>
        <Reveal className="lg:col-span-7" delay={0.1}>
          <h3 className="font-serif text-3xl">Questions people ask</h3>
          <div className="mt-4">
            {HOME_SEO.faqs.map(([q, a]) => (
              <Accordion key={q} title={q}>
                <p className="text-[0.9375rem] leading-relaxed text-espresso/80">{a}</p>
              </Accordion>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}
