import { motion } from 'framer-motion'

/**
 * Hand-drawn hero art: a reading desk with books, a tablet showing a download, an open book
 * with a rising chart, tea, a plant, a paper plane and a ₹ coin. Lines draw themselves in on load.
 * Brand colours only (espresso ink, champagne accents, ivory paper). A displacement filter gives
 * the strokes a slight hand-made wobble.
 */

const ease = [0.22, 1, 0.36, 1]
const START = 0.3

// Each stroke draws in after the previous group; fills fade in once the outline is down.
const draw = (i, d = 1.1) => ({
  initial: { pathLength: 0, opacity: 0 },
  animate: { pathLength: 1, opacity: 1 },
  transition: { pathLength: { duration: d, delay: START + i * 0.12, ease }, opacity: { duration: 0.01, delay: START + i * 0.12 } },
})
const fill = (i) => ({
  initial: { opacity: 0 },
  animate: { opacity: 1 },
  transition: { duration: 0.8, delay: START + i * 0.12 + 0.6 },
})

const INK = 'fill-none stroke-espresso'
const sparkle = (x, y, s = 1) =>
  `M${x} ${y - 12 * s} C${x + 2 * s} ${y - 2 * s} ${x + 2 * s} ${y - 2 * s} ${x + 12 * s} ${y} C${x + 2 * s} ${y + 2 * s} ${x + 2 * s} ${y + 2 * s} ${x} ${y + 12 * s} C${x - 2 * s} ${y + 2 * s} ${x - 2 * s} ${y + 2 * s} ${x - 12 * s} ${y} C${x - 2 * s} ${y - 2 * s} ${x - 2 * s} ${y - 2 * s} ${x} ${y - 12 * s} Z`

export default function HeroIllustration({ className = '' }) {
  return (
    <svg viewBox="16 84 488 452" className={className} role="img" aria-labelledby="hero-art-title">
      <title id="hero-art-title">Hand-drawn illustration of books, a tablet downloading an ebook, tea and a plant</title>
      <defs>
        <filter id="hand-drawn" x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="7" />
          <feDisplacementMap in="SourceGraphic" scale="3.2" />
        </filter>
        <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <line x1="0" y1="0" x2="0" y2="7" className="stroke-champagne" strokeWidth="1.4" />
        </pattern>
      </defs>

      <g filter="url(#hand-drawn)" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.6">
        {/* Ground line */}
        <motion.path {...draw(0, 1.4)} d="M36 522 C150 515 330 527 466 518" className={INK} />

        {/* Tablet with a download on screen */}
        <motion.path {...fill(1)} d="M184 172 L328 168 Q342 168 342 182 L346 386 Q346 400 332 400 L186 404 Q172 404 172 390 L170 186 Q170 172 184 172 Z" className="fill-ivory" />
        <motion.path {...draw(1)} d="M184 172 L328 168 Q342 168 342 182 L346 386 Q346 400 332 400 L186 404 Q172 404 172 390 L170 186 Q170 172 184 172 Z" className={INK} />
        <motion.path {...draw(2)} d="M190 194 L324 191 L327 372 L192 376 Z" className={INK} strokeWidth="1.8" />
        <motion.circle {...draw(2, 0.6)} cx="259" cy="389" r="4.5" className={INK} strokeWidth="1.8" />
        <motion.path {...draw(3, 0.6)} d="M206 212 L270 211" className={INK} strokeWidth="2" />
        <motion.path {...draw(3, 0.6)} d="M206 226 L302 225" className={INK} strokeWidth="1.6" />
        <motion.path {...fill(4)} d="M232 318 L232 332 L286 331 L286 317" className="fill-none stroke-champagne" strokeWidth="9" opacity="0.35" />
        <motion.path {...draw(4, 0.7)} d="M258 248 L258 302" className={INK} />
        <motion.path {...draw(4, 0.5)} d="M240 284 L258 303 L276 284" className={INK} />
        <motion.path {...draw(5, 0.6)} d="M232 316 L232 332 L286 331 L286 315" className={INK} />
        <motion.path {...draw(5, 0.6)} d="M206 348 L308 347" className={INK} strokeWidth="1.6" />
        <motion.path {...draw(5, 0.6)} d="M206 360 L282 359" className={INK} strokeWidth="1.6" />

        {/* Book stack */}
        <motion.path {...fill(6)} d="M58 520 L200 516 L202 490 L60 494 Z" className="fill-champagne/45" />
        <motion.path {...draw(6)} d="M58 520 L200 516 L202 490 L60 494 Z" className={INK} />
        <motion.path {...draw(6, 0.5)} d="M76 497 L77 518 M88 497 L89 518" className={INK} strokeWidth="1.6" />
        <motion.path {...fill(7)} d="M70 490 L190 487 L188 464 L68 467 Z" fill="url(#hatch)" />
        <motion.path {...draw(7)} d="M70 490 L190 487 L188 464 L68 467 Z" className={INK} />
        <motion.path {...fill(8)} d="M62 462 L176 452 L178 432 L64 442 Z" className="fill-ivory" />
        <motion.path {...draw(8)} d="M62 462 L176 452 L178 432 L64 442 Z" className={INK} />
        <motion.path {...draw(8, 0.5)} d="M150 437 L152 456" className={INK} strokeWidth="1.6" />

        {/* Tea mug with steam */}
        <motion.path {...fill(9)} d="M82 370 L86 426 Q88 434 96 434 L128 434 Q136 434 138 426 L142 370 Z" className="fill-ivory" />
        <motion.path {...draw(9)} d="M82 370 L86 426 Q88 434 96 434 L128 434 Q136 434 138 426 L142 370 Z" className={INK} />
        <motion.path {...draw(9, 0.6)} d="M82 370 C94 364 130 364 142 370" className={INK} />
        <motion.path {...draw(10, 0.7)} d="M141 384 C162 382 164 412 139 414" className={INK} />
        <motion.path {...draw(10, 0.5)} d="M92 396 C104 402 120 402 132 396" className="fill-none stroke-champagne" strokeWidth="2" />
        <motion.path {...draw(11, 1.2)} d="M100 354 C92 342 108 332 100 318" className={INK} strokeWidth="2" />
        <motion.path {...draw(11, 1.2)} d="M120 352 C112 338 128 330 120 314" className={INK} strokeWidth="2" />

        {/* Open book with a rising chart */}
        <motion.path {...fill(12)} d="M312 448 C278 436 240 438 214 450 L218 512 C246 500 282 500 312 512 C342 500 378 500 406 512 L410 450 C386 438 346 436 312 448 Z" className="fill-ivory" />
        <motion.path {...draw(12)} d="M312 448 C278 436 240 438 214 450 L218 512 C246 500 282 500 312 512 Z" className={INK} />
        <motion.path {...draw(12)} d="M312 448 C346 436 386 438 410 450 L406 512 C378 500 344 500 312 512 Z" className={INK} />
        <motion.path {...draw(13, 0.5)} d="M312 448 L312 512" className={INK} strokeWidth="1.8" />
        <motion.path {...draw(13, 0.6)} d="M228 466 C252 460 278 460 300 466 M228 480 C252 474 278 474 300 480 M228 494 C246 489 262 489 276 494" className={INK} strokeWidth="1.5" />
        <motion.path {...draw(14, 0.9)} d="M326 494 L346 480 L362 486 L390 462" className="fill-none stroke-champagne" strokeWidth="3" />
        <motion.path {...draw(14, 0.5)} d="M379 461 L391 461 L389 473" className="fill-none stroke-champagne" strokeWidth="3" />

        {/* Plant */}
        <motion.path {...fill(15)} d="M447 460 C420 440 414 408 424 380 C442 402 450 430 447 460 Z M448 460 C462 430 478 414 492 414 C488 440 470 456 448 460 Z M446 460 C440 418 450 380 466 356 C478 388 466 428 446 460 Z" className="fill-champagne/40" />
        <motion.path {...draw(15)} d="M447 460 C420 440 414 408 424 380 C442 402 450 430 447 460 Z" className={INK} strokeWidth="2.2" />
        <motion.path {...draw(15)} d="M448 460 C462 430 478 414 492 414 C488 440 470 456 448 460 Z" className={INK} strokeWidth="2.2" />
        <motion.path {...draw(15)} d="M446 460 C440 418 450 380 466 356 C478 388 466 428 446 460 Z" className={INK} strokeWidth="2.2" />
        <motion.path {...draw(16, 0.6)} d="M446 458 C436 430 430 408 426 388 M448 458 C460 438 472 426 486 418 M446 458 C450 420 456 392 464 366" className={INK} strokeWidth="1.4" />
        <motion.path {...fill(16)} d="M418 460 L476 460 L474 470 L420 470 Z M422 470 L472 470 L466 518 L428 518 Z" className="fill-ivory" />
        <motion.path {...draw(16)} d="M418 460 L476 460 L474 470 L420 470 Z" className={INK} />
        <motion.path {...draw(16)} d="M422 470 L472 470 L466 518 L428 518 Z" className={INK} />

        {/* Paper plane with a looping trail */}
        <motion.path {...fill(17)} d="M60 250 L150 216 L104 270 Z" className="fill-ivory" />
        <motion.path {...draw(17, 0.8)} d="M60 250 L150 216 L104 270 Z M150 216 L96 252 L104 270" className={INK} />
        <motion.path {...draw(18, 1.2)} d="M56 256 C28 272 38 312 68 302 C88 295 80 276 62 288" className={INK} strokeWidth="1.8" strokeDasharray="4 7" />

        {/* ₹ coin */}
        <motion.circle {...fill(18)} cx="420" cy="200" r="24" className="fill-champagne/45" />
        <motion.circle {...draw(18, 0.9)} cx="420" cy="200" r="24" className={INK} />
        <motion.path {...draw(19, 0.4)} d="M410 188 L431 188 M410 196 L431 196" className={INK} strokeWidth="2.2" />
        <motion.path {...draw(19, 0.7)} d="M415 188 C428 188 430 204 413 204 L428 216" className={INK} strokeWidth="2.2" />

        {/* Sparkles */}
        <motion.path {...draw(20, 0.6)} d={sparkle(118, 150)} className="fill-champagne/60 stroke-espresso" strokeWidth="1.8" />
        <motion.path {...draw(20, 0.6)} d={sparkle(456, 108, 0.8)} className={INK} strokeWidth="1.8" />
        <motion.path {...draw(21, 0.6)} d={sparkle(214, 126, 0.6)} className="fill-champagne/60 stroke-espresso" strokeWidth="1.6" />
        <motion.path {...draw(21, 0.6)} d={sparkle(372, 420, 0.55)} className={INK} strokeWidth="1.6" />
      </g>
    </svg>
  )
}
