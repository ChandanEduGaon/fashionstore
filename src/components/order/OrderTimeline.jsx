import { motion } from 'framer-motion'
import { Check, ExternalLink, Truck } from 'lucide-react'

const DAY = 86_400_000
const fmtDay = (v) => new Date(v).toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
const fmtTime = (v) => new Date(v).toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })

/** Shopper-facing delivery estimate: 7 to 8 days after the order ships. */
function estimate(tracking) {
  const [, shipped, outForDelivery, delivered] = tracking.steps
  if (delivered.done) return delivered.at ? `Delivered on ${fmtDay(delivered.at)}` : 'Delivered'
  if (outForDelivery.done) {
    const today = !outForDelivery.at || new Date(outForDelivery.at).toDateString() === new Date().toDateString()
    return today ? 'Arriving today' : `Out for delivery since ${fmtDay(outForDelivery.at)}`
  }
  if (tracking.expectedBy) return `Expected by ${fmtDay(tracking.expectedBy)}`
  if (shipped.done && shipped.at) {
    const from = new Date(shipped.at).getTime()
    return `Expected between ${fmtDay(from + 7 * DAY)} and ${fmtDay(from + 8 * DAY)}`
  }
  return 'Delivery expected within 7 to 8 days after your order ships'
}

/** Ordered → Shipped → Out for delivery → Delivered. Vertical on phones, horizontal from sm. */
export default function OrderTimeline({ tracking }) {
  const { steps, stage } = tracking
  const progress = (stage / (steps.length - 1)) * 100

  return (
    <section aria-labelledby="tracking-title" className="mx-auto mt-14 max-w-4xl border border-champagne/60 p-6 sm:p-10">
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
        <h2 id="tracking-title" className="font-serif text-3xl">
          Track your order
        </h2>
        <p className="text-sm text-espresso/80">{estimate(tracking)}</p>
      </div>

      <ol className="relative mt-10 grid gap-8 sm:grid-cols-4 sm:gap-4">
        {/* Rail: horizontal from sm, vertical on phones */}
        <div className="absolute top-4 right-[12.5%] left-[12.5%] hidden h-px bg-champagne/50 sm:block" aria-hidden>
          <motion.div className="h-full bg-espresso" initial={{ width: 0 }} animate={{ width: `${progress}%` }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} />
        </div>
        <div className="absolute top-4 bottom-4 left-4 w-px bg-champagne/50 sm:hidden" aria-hidden>
          <motion.div className="w-full bg-espresso" initial={{ height: 0 }} animate={{ height: `${progress}%` }} transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }} />
        </div>

        {steps.map((s, i) => {
          const current = i === stage && i < steps.length - 1
          return (
            <li key={s.key} className="relative flex items-start gap-4 sm:flex-col sm:items-center sm:text-center" aria-current={i === stage ? 'step' : undefined}>
              <span
                className={`relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
                  s.done ? 'border-espresso bg-espresso text-ivory' : 'border-champagne/70 bg-ivory text-espresso/40'
                }`}
              >
                {s.done ? <Check size={14} strokeWidth={2} aria-hidden /> : <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden />}
                {current && <span className="absolute inset-0 animate-ping rounded-full border border-champagne" aria-hidden />}
              </span>
              <div className="pt-1 sm:pt-0">
                <p className={`text-sm ${s.done ? 'font-medium text-espresso' : 'text-espresso/60'}`}>
                  {s.label}
                  <span className="sr-only">{s.done ? ', done' : ', pending'}</span>
                </p>
                {s.done && s.at ? (
                  <p className="mt-1 text-xs text-espresso/70 tabular-nums">
                    {fmtDay(s.at)}
                    <span className="text-espresso/50"> · {fmtTime(s.at)}</span>
                  </p>
                ) : (
                  <p className="mt-1 text-xs text-espresso/50">{s.done ? 'Done' : 'Pending'}</p>
                )}
              </div>
            </li>
          )
        })}
      </ol>

      {(tracking.courier || tracking.number) && (
        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-champagne/50 pt-6 text-sm">
          <p className="flex items-center gap-3">
            <Truck size={16} strokeWidth={1.4} className="text-champagne" aria-hidden />
            <span>
              {tracking.courier && <span className="font-medium">{tracking.courier}</span>}
              {tracking.number && (
                <span className="text-espresso/75 tabular-nums">
                  {tracking.courier ? ' · ' : ''}Tracking no. {tracking.number}
                </span>
              )}
            </span>
          </p>
          {tracking.url && (
            <a href={tracking.url} target="_blank" rel="noopener noreferrer" className="link-underline inline-flex items-center gap-1.5 text-xs">
              Track with courier <ExternalLink size={12} aria-hidden />
            </a>
          )}
        </div>
      )}
    </section>
  )
}
