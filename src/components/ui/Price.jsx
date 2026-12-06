import { formatPrice } from '../../lib/format'

export default function Price({ price, originalPrice, discount, currency, size = 'sm' }) {
  if (price == null) {
    return <p className="text-sm text-espresso/70">Price unavailable</p>
  }
  const main = size === 'lg' ? 'text-2xl' : 'text-[0.9375rem]'
  return (
    <p className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
      <span className={`${main} font-medium tabular-nums`}>{formatPrice(price, currency)}</span>
      {originalPrice != null && (
        <span className="text-sm text-espresso/70 tabular-nums line-through">
          <span className="sr-only">Original price </span>
          {formatPrice(originalPrice, currency)}
        </span>
      )}
      {discount != null && (
        <span className="text-xs font-medium tracking-wide text-espresso underline decoration-champagne decoration-2 underline-offset-4">
          {discount}% off
        </span>
      )}
    </p>
  )
}
