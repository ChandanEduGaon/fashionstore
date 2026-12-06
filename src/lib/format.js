const formatters = new Map()

/** Format a price in its currency (INR by default) with Indian digit grouping. */
export function formatPrice(value, currency = 'INR') {
  if (value == null) return null
  if (!formatters.has(currency)) {
    let f
    try {
      f = new Intl.NumberFormat('en-IN', { style: 'currency', currency, maximumFractionDigits: 0 })
    } catch {
      f = new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 })
    }
    formatters.set(currency, f)
  }
  return formatters.get(currency).format(value)
}

export const FREE_SHIPPING_THRESHOLD = 2999
