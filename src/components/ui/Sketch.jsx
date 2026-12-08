import { useId } from 'react'
import { motion } from 'framer-motion'

/**
 * Hand-drawn brand art. Every scene is a list of strokes and shapes in a 400 × 400 box, drawn in
 * order when it scrolls into view. Brand colours only: ink (espresso, or ivory on dark sections),
 * champagne accents and paper fills. A displacement filter gives the lines a hand-made wobble.
 *
 * Element types:
 *   paper | tint | hatch      filled shape with an ink outline
 *   ink | thin | accent | dash  strokes
 */

const circ = (cx, cy, r) => `M${cx - r} ${cy} A${r} ${r} 0 1 0 ${cx + r} ${cy} A${r} ${r} 0 1 0 ${cx - r} ${cy} Z`
const sparkle = (x, y, s = 1) => {
  const a = 12 * s
  const b = 2 * s
  return `M${x} ${y - a} C${x + b} ${y - b} ${x + b} ${y - b} ${x + a} ${y} C${x + b} ${y + b} ${x + b} ${y + b} ${x} ${y + a} C${x - b} ${y + b} ${x - b} ${y + b} ${x - a} ${y} C${x - b} ${y - b} ${x - b} ${y - b} ${x} ${y - a} Z`
}

const GROUND = ['ink', 'M36 342 C140 336 260 346 366 338']

export const SCENES = {
  // Stack of books, two standing books, a bookmark and a moon: reading tonight
  ebooks: [
    GROUND,
    ['tint', 'M90 338 L250 334 L252 306 L92 310 Z'],
    ['thin', 'M108 313 L109 336 M120 313 L121 336'],
    ['hatch', 'M104 306 L238 303 L236 278 L102 281 Z'],
    ['paper', 'M96 278 L224 268 L226 246 L98 256 Z'],
    ['thin', 'M196 252 L198 272'],
    ['accent', 'M150 262 L152 292 L158 285 L165 292 L163 261'],
    ['tint', 'M262 338 L262 200 L296 200 L296 338 Z'],
    ['thin', 'M270 228 L288 228 M270 240 L288 240 M270 318 L288 318'],
    ['paper', 'M300 338 L330 214 L362 222 L332 342 Z'],
    ['thin', 'M322 248 L344 254'],
    ['paper', 'M200 118 C180 128 180 158 200 168 C178 170 160 154 162 136 C164 118 182 108 200 118 Z'],
    ['ink', sparkle(130, 160, 0.8)],
    ['ink', sparkle(320, 140, 0.6)],
  ],

  // Spiral notebook with a checklist and a pencil
  guides: [
    ['paper', 'M110 90 L300 84 L306 330 L116 336 Z'],
    ['thin', [120, 150, 180, 210, 240, 270, 300].map((y) => circ(112, y, 6)).join(' ')],
    ['ink', 'M140 118 L252 115'],
    ['paper', 'M140 148 L158 148 L158 166 L140 166 Z M140 192 L158 192 L158 210 L140 210 Z M140 236 L158 236 L158 254 L140 254 Z M140 280 L158 280 L158 298 L140 298 Z'],
    ['accent', 'M143 156 L149 163 L163 142 M143 200 L149 207 L163 186 M143 244 L149 251 L163 230'],
    ['thin', 'M172 158 L272 156 M172 202 L256 200 M172 246 L266 244 M172 290 L238 288'],
    ['tint', 'M300 300 L360 180 L378 189 L318 309 Z'],
    ['paper', 'M300 300 L318 309 L300 328 Z'],
    ['ink', 'M352 176 L370 185 M300 320 L300 328 L307 324'],
    ['ink', sparkle(336, 108, 0.7)],
    ['ink', sparkle(72, 210, 0.5)],
  ],

  // Laptop showing a page layout, with loose template cards
  templates: [
    ['paper', 'M100 110 L300 106 L304 250 L104 254 Z'],
    ['thin', 'M114 122 L288 119 L291 238 L117 241 Z'],
    ['hatch', 'M126 132 L278 130 L278 146 L126 148 Z'],
    ['tint', 'M126 158 L190 157 L191 226 L127 227 Z'],
    ['thin', 'M204 162 L276 161 M204 176 L270 175 M204 190 L262 189'],
    ['accent', 'M204 208 L246 207 L246 222 L204 223 Z'],
    ['tint', 'M70 256 L334 252 L350 276 L56 280 Z'],
    ['thin', 'M182 266 L226 265'],
    ['paper', 'M40 140 L84 132 L92 190 L48 198 Z'],
    ['thin', 'M52 152 L78 148 M54 164 L80 160 M56 176 L72 174'],
    ['paper', 'M318 120 L364 126 L358 184 L312 178 Z'],
    ['accent', circ(338, 152, 12)],
    ['ink', sparkle(300, 310, 0.6)],
    ['ink', sparkle(90, 320, 0.8)],
  ],

  // Planner page with a calendar grid and a sticky note
  printables: [
    ['paper', 'M100 90 L300 94 L296 330 L96 326 Z'],
    ['ink', [140, 200, 260].map((x) => circ(x, 92, 8)).join(' ')],
    ['ink', 'M120 122 L230 124'],
    ['thin', 'M116 146 L284 148 L282 310 L114 308 Z'],
    ['thin', 'M115 188 L283 190 M115 228 L283 230 M114 268 L282 270 M158 147 L156 309 M200 147 L198 309 M242 148 L240 310'],
    ['tint', 'M160 192 L198 192 L198 228 L160 228 Z'],
    ['accent', circ(220, 250, 14)],
    ['accent', 'M124 166 L130 173 L144 156 M250 286 L256 293 L270 276'],
    ['tint', 'M288 222 L350 232 L340 292 L278 282 Z'],
    ['thin', 'M294 244 L334 250 M292 258 L326 263'],
    ['ink', sparkle(334, 120, 0.7)],
    ['ink', sparkle(66, 260, 0.5)],
  ],

  // Gift box with a bow and files spilling out
  bundles: [
    GROUND,
    ['paper', 'M124 168 L138 96 L184 104 L172 172 Z'],
    ['thin', 'M144 112 L174 117 M142 124 L168 128 M140 136 L172 141'],
    ['paper', 'M228 170 L246 100 L290 110 L274 176 Z'],
    ['thin', 'M250 118 L280 124 M248 130 L272 135'],
    ['tint', 'M110 200 L290 200 L284 334 L116 334 Z'],
    ['paper', 'M96 170 L304 170 L302 202 L98 202 Z'],
    ['accent', 'M199 202 L201 334'],
    ['thin', 'M192 202 L194 334 M207 202 L209 334 M192 170 L193 202 M207 170 L208 202'],
    ['paper', 'M200 170 C170 130 148 150 170 166 C180 172 192 172 200 170 C208 172 220 172 230 166 C252 150 230 130 200 170 Z'],
    ['ink', sparkle(92, 120, 0.7)],
    ['ink', sparkle(324, 96, 0.8)],
    ['ink', sparkle(336, 250, 0.5)],
  ],

  // The same book on a laptop, a tablet and a phone
  devices: [
    GROUND,
    ['paper', 'M110 130 L290 126 L294 256 L114 260 Z'],
    ['tint', 'M172 146 L232 145 L234 240 L174 241 Z'],
    ['thin', 'M186 166 L220 165 M188 178 L214 177 M196 222 L212 222'],
    ['tint', 'M84 262 L320 258 L336 282 L70 286 Z'],
    ['paper', 'M44 190 L110 186 Q118 186 118 194 L122 300 Q122 308 114 308 L50 311 Q42 311 42 303 L38 198 Q38 190 44 190 Z'],
    ['hatch', 'M54 204 L106 201 L108 288 L56 291 Z'],
    ['paper', 'M300 200 L344 198 Q352 198 352 206 L354 300 Q354 308 346 308 L304 310 Q296 310 296 302 L294 208 Q294 200 300 200 Z'],
    ['tint', 'M306 216 L340 215 L341 284 L307 285 Z'],
    ['accent', 'M150 104 C190 74 250 78 280 106'],
    ['accent', 'M268 100 L281 107 L277 93'],
    ['ink', sparkle(76, 140, 0.6)],
    ['ink', sparkle(338, 150, 0.7)],
  ],

  // Desk lamp over a notebook, pen and tea (works on the dark story section)
  desk: [
    GROUND,
    ['paper', 'M50 262 L54 302 Q56 308 62 308 L86 308 Q92 308 94 302 L98 262 Z'],
    ['ink', 'M97 272 C112 272 112 294 95 294'],
    ['thin', 'M66 248 C60 238 72 230 66 220 M82 246 C76 236 88 228 82 218'],
    ['paper', 'M100 304 L240 296 L246 336 L104 342 Z'],
    ['thin', 'M172 300 L174 338'],
    ['thin', 'M112 316 C122 310 132 320 142 314 C150 309 156 318 164 313 M114 328 C124 322 134 330 144 325'],
    ['thin', 'M184 312 L232 309 M186 324 L226 321'],
    ['tint', 'M196 282 L236 250 L242 257 L202 290 Z'],
    ['paper', 'M196 282 L202 290 L190 294 Z'],
    ['tint', 'M250 334 L322 334 L318 320 L254 320 Z'],
    ['ink', 'M288 320 L262 232 L318 172'],
    ['ink', circ(262, 232, 6)],
    ['paper', 'M298 150 L350 196 L326 216 L280 170 Z'],
    ['accent', 'M316 218 L294 262 M328 216 L318 270 M340 210 L348 258'],
    ['ink', sparkle(110, 140, 0.8)],
    ['ink', sparkle(200, 96, 0.5)],
    ['paper', 'M152 196 C136 204 136 228 152 236 C134 238 120 226 122 212 C124 198 138 190 152 196 Z'],
  ],

  // Open box of books on the way, with a paper plane and a clock
  delivery: [
    GROUND,
    ['paper', 'M140 232 L150 150 L184 154 L176 234 Z'],
    ['hatch', 'M186 232 L190 140 L222 140 L220 232 Z'],
    ['tint', 'M228 232 L244 160 L274 166 L262 236 Z'],
    ['tint', 'M110 230 L290 230 L286 338 L114 338 Z'],
    ['paper', 'M110 230 L72 204 L172 200 L196 230 Z'],
    ['paper', 'M204 230 L228 200 L328 204 L290 230 Z'],
    ['thin', 'M150 280 L250 278'],
    ['paper', circ(320, 108, 28)],
    ['ink', 'M320 108 L320 90 M320 108 L333 116'],
    ['paper', 'M60 120 L140 90 L100 140 Z'],
    ['ink', 'M140 90 L92 122 L100 140'],
    ['dash', 'M56 126 C30 140 40 170 66 160 C80 155 76 142 64 148'],
    ['ink', sparkle(250, 100, 0.6)],
  ],
}

const TONES = {
  light: { ink: 'stroke-espresso', paper: 'fill-ivory', tint: 'fill-champagne/45' },
  dark: { ink: 'stroke-ivory', paper: 'fill-espresso', tint: 'fill-champagne/35' },
}

const ease = [0.22, 1, 0.36, 1]

/**
 * <Sketch scene="ebooks" />. tone="dark" for espresso sections.
 * animate=false renders the finished drawing (e.g. inside lists that re-render often).
 */
export default function Sketch({ scene, tone = 'light', title, className = '', animate = true }) {
  const uid = useId().replace(/:/g, '')
  const items = SCENES[scene] ?? SCENES.ebooks
  const t = TONES[tone] ?? TONES.light
  const view = { once: true, margin: '0px 0px -15% 0px' }
  const motionProps = (i, kind) => {
    if (!animate) return {}
    const delay = 0.15 + i * 0.07
    return kind === 'fill'
      ? { initial: { opacity: 0 }, whileInView: { opacity: 1 }, viewport: view, transition: { duration: 0.7, delay: delay + 0.45 } }
      : {
          initial: { pathLength: 0, opacity: 0 },
          whileInView: { pathLength: 1, opacity: 1 },
          viewport: view,
          transition: { pathLength: { duration: 1, delay, ease }, opacity: { duration: 0.01, delay } },
        }
  }

  return (
    <svg viewBox="22 70 366 288" className={className} role={title ? 'img' : undefined} aria-hidden={title ? undefined : true} aria-label={title}>
      <defs>
        <filter id={`wobble-${uid}`} x="-5%" y="-5%" width="110%" height="110%">
          <feTurbulence type="fractalNoise" baseFrequency="0.02" numOctaves="2" seed="5" />
          <feDisplacementMap in="SourceGraphic" scale="2.6" />
        </filter>
        <pattern id={`hatch-${uid}`} width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)">
          <line x1="0" y1="0" x2="0" y2="7" className="stroke-champagne" strokeWidth="1.4" />
        </pattern>
      </defs>
      <g filter={`url(#wobble-${uid})`} strokeLinecap="round" strokeLinejoin="round">
        {items.map(([type, d], i) => {
          if (type === 'paper' || type === 'tint' || type === 'hatch') {
            const fillProps = type === 'hatch' ? { fill: `url(#hatch-${uid})` } : { className: type === 'paper' ? t.paper : t.tint }
            return (
              <g key={i}>
                <motion.path {...motionProps(i, 'fill')} d={d} {...fillProps} />
                <motion.path {...motionProps(i, 'stroke')} d={d} className={`fill-none ${t.ink}`} strokeWidth="2.4" />
              </g>
            )
          }
          const stroke = type === 'accent' ? 'stroke-champagne' : t.ink
          const width = type === 'thin' || type === 'dash' ? 1.6 : type === 'accent' ? 2.8 : 2.4
          return (
            <motion.path
              key={i}
              {...motionProps(i, type === 'dash' ? 'fill' : 'stroke')}
              d={d}
              className={`fill-none ${stroke}`}
              strokeWidth={width}
              strokeDasharray={type === 'dash' ? '4 7' : undefined}
            />
          )
        })}
      </g>
    </svg>
  )
}
