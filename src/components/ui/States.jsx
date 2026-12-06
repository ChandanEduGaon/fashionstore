import { Link } from 'react-router-dom'

export function ProductGridSkeleton({ count = 8, columns = 'grid-cols-2 lg:grid-cols-4' }) {
  return (
    <div className={`grid gap-x-4 gap-y-10 sm:gap-x-6 ${columns}`} role="status" aria-label="Loading products">
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[3/4] bg-espresso/[0.06]" />
          <div className="mt-4 h-3 w-1/3 bg-espresso/[0.06]" />
          <div className="mt-3 h-3 w-4/5 bg-espresso/[0.06]" />
          <div className="mt-3 h-3 w-1/4 bg-espresso/[0.06]" />
        </div>
      ))}
    </div>
  )
}

export function ErrorState({ title = 'Something went wrong', message, onRetry }) {
  return (
    <div className="flex flex-col items-center border-y border-champagne/50 px-6 py-16 text-center" role="alert">
      <p className="label mb-4 text-espresso/70">Unable to load</p>
      <h3 className="font-serif text-3xl">{title}</h3>
      {message && <p className="mt-3 max-w-md text-sm leading-relaxed text-espresso/70">{message}</p>}
      {onRetry && (
        <button type="button" onClick={onRetry} className="btn-outline mt-8">
          Try again
        </button>
      )}
    </div>
  )
}

export function EmptyState({ title, message, action }) {
  return (
    <div className="flex flex-col items-center border-y border-champagne/50 px-6 py-16 text-center">
      <span className="mb-6 h-10 w-px bg-champagne" aria-hidden />
      <h3 className="font-serif text-3xl sm:text-4xl">{title}</h3>
      {message && <p className="mt-3 max-w-md text-sm leading-relaxed text-espresso/70">{message}</p>}
      {action && (
        <Link to={action.to} className="btn-outline mt-8">
          {action.label}
        </Link>
      )}
    </div>
  )
}
