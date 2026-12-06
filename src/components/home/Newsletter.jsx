import { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import Reveal from '../ui/Reveal'

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

export default function Newsletter() {
  const [email, setEmail] = useState('')
  const [status, setStatus] = useState('idle') // idle | invalid | done

  function submit(e) {
    e.preventDefault()
    if (!EMAIL_RE.test(email.trim())) return setStatus('invalid')
    // No subscription endpoint exists yet — nothing is stored; say so honestly.
    setStatus('done')
    setEmail('')
  }

  return (
    <section id="newsletter" className="scroll-mt-24 py-20 lg:py-28" aria-labelledby="newsletter-title">
      <Reveal className="container-luxe flex flex-col items-center text-center">
        <span className="mb-8 h-12 w-px bg-champagne" aria-hidden />
        <p className="label text-espresso/70">The Journal</p>
        <h2 id="newsletter-title" className="mt-5 max-w-2xl font-serif text-[2.5rem] leading-[1.05] sm:text-5xl lg:text-6xl">
          Be the first to <em className="italic">know.</em>
        </h2>
        <p className="mt-5 max-w-md text-[0.9375rem] leading-relaxed text-espresso/75">
          New arrivals, private previews and styling notes — delivered with restraint, never more than we’d want ourselves.
        </p>

        <div className="mt-10 w-full max-w-lg">
          <AnimatePresence mode="wait">
            {status === 'done' ? (
              <motion.p key="done" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="font-serif text-2xl" role="status">
                Thank you — sign-ups open very soon.
              </motion.p>
            ) : (
              <motion.form key="form" onSubmit={submit} exit={{ opacity: 0 }} noValidate>
                <label htmlFor="newsletter-email" className="sr-only">
                  Email address
                </label>
                <div className={`flex items-center border-b transition-colors ${status === 'invalid' ? 'border-espresso' : 'border-espresso/40 focus-within:border-espresso'}`}>
                  <input
                    id="newsletter-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value)
                      if (status === 'invalid') setStatus('idle')
                    }}
                    placeholder="Your email address"
                    autoComplete="email"
                    aria-invalid={status === 'invalid'}
                    aria-describedby={status === 'invalid' ? 'newsletter-error' : undefined}
                    className="min-h-12 w-full bg-transparent text-[0.9375rem] placeholder:text-espresso/45 focus:outline-none"
                  />
                  <button type="submit" className="label flex min-h-12 shrink-0 items-center gap-2 pl-4">
                    Subscribe <ArrowRight size={14} strokeWidth={1.3} aria-hidden />
                  </button>
                </div>
                {status === 'invalid' && (
                  <p id="newsletter-error" className="mt-3 text-left text-xs text-espresso" role="alert">
                    Please enter a valid email address.
                  </p>
                )}
                <p className="mt-4 text-xs text-espresso/70">Our newsletter launches soon. We will never share your email.</p>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </Reveal>
    </section>
  )
}
