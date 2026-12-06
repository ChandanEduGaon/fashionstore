import { Link } from 'react-router-dom'

/** Typographic wordmark in the brand's espresso — the brand mark from the logo file, simplified to the palette. */
export default function Logo({ className = '', light = false, align = 'center', onClick }) {
  return (
    <Link to="/" onClick={onClick} aria-label="Ivana's Store — home" className={`group inline-flex flex-col leading-none ${align === 'start' ? 'items-start' : 'items-center'} ${light ? 'text-ivory' : 'text-espresso'} ${className}`}>
      <span className="font-serif text-[1.5rem] font-medium tracking-[0.22em] sm:text-[1.75rem]">IVANA&rsquo;S</span>
      <span className="mt-1 text-[0.5rem] font-medium tracking-[0.55em] opacity-80 sm:text-[0.5625rem]">
        STORE
      </span>
    </Link>
  )
}
