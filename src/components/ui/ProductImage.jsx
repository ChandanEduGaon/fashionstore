import { useState } from 'react'
import { ImageOff } from 'lucide-react'

/**
 * Renders a product image from an ordered list of candidate URLs
 * (saved copy → shop original). Falls back to an ivory placeholder.
 */
export default function ProductImage({ sources = [], alt = '', className = '', imgClassName = '', loading = 'lazy', sizes, fetchPriority }) {
  const [index, setIndex] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const key = sources.join('|')
  const [prevKey, setPrevKey] = useState(key)

  // Reset during render (not in an effect) so a cached image's early onLoad is never overwritten.
  if (prevKey !== key) {
    setPrevKey(key)
    setIndex(0)
    setLoaded(false)
  }

  const src = sources[index]

  return (
    <div className={`relative overflow-hidden bg-espresso/[0.04] ${className}`}>
      {src ? (
        <img
          key={src}
          src={src}
          alt={alt}
          sizes={sizes}
          loading={loading}
          fetchPriority={fetchPriority ?? (loading === 'eager' ? 'high' : 'auto')}
          decoding="async"
          referrerPolicy="no-referrer"
          onLoad={() => setLoaded(true)}
          onError={() => {
            setLoaded(false)
            setIndex((i) => i + 1)
          }}
          className={`h-full w-full object-cover transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
        />
      ) : (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 text-espresso/70">
          <ImageOff size={22} strokeWidth={1.25} aria-hidden />
          <span className="label text-[0.625rem]">Image unavailable</span>
        </div>
      )}
      {src && !loaded && <div className="absolute inset-0 animate-pulse bg-espresso/[0.04]" aria-hidden />}
    </div>
  )
}
