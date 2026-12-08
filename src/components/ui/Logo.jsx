import { Link } from 'react-router-dom'

/**
 * Brand logo from /public:
 *   horizontal  x-logo.svg   icon + IVANA'S + DIGITAL PRODUCTS (header, footer, menus)
 *   icon        logo.svg     the triangle mark only (tight spaces)
 * light: the ivory version for dark backgrounds (x-logo-light.svg, logo-light.svg).
 * Size it with a height class, e.g. className="h-10".
 */
const FILES = {
  horizontal: { dark: '/x-logo.svg', light: '/x-logo-light.svg', ratio: 1200 / 394.5 },
  icon: { dark: '/logo.svg', light: '/logo-light.svg', ratio: 546.75 / 432.75 },
}

export function LogoImage({ variant = 'horizontal', light = false, className = 'h-10', alt = 'Ivana’s Store' }) {
  const f = FILES[variant] ?? FILES.horizontal
  return (
    <img
      src={light ? f.light : f.dark}
      alt={alt}
      width={Math.round(40 * f.ratio)}
      height={40}
      decoding="async"
      className={`block w-auto select-none ${className}`}
      draggable={false}
    />
  )
}

export default function Logo({ variant = 'horizontal', light = false, className = 'h-9 sm:h-11', onClick, to = '/' }) {
  return (
    <Link to={to} onClick={onClick} aria-label="Ivana’s Store home" className="inline-flex shrink-0 items-center">
      <LogoImage variant={variant} light={light} className={className} alt="" />
    </Link>
  )
}
