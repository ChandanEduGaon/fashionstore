import { useState } from 'react'
import { editorialImage } from '../../lib/media'

/** Art-directed brand photography with a soft fade-in and graceful fallback. */
export default function EditorialImage({ id, alt, className = '', imgClassName = '', sizes = '100vw', priority = false }) {
  const [loaded, setLoaded] = useState(false)
  const [failed, setFailed] = useState(false)
  const { src, srcSet } = editorialImage(id)
  return (
    <div className={`${className.includes("absolute") ? "" : "relative"} overflow-hidden bg-champagne/20 ${className}`}>
      {!failed && (
        <img
          src={src}
          srcSet={srcSet}
          sizes={sizes}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          fetchPriority={priority ? 'high' : undefined}
          decoding="async"
          onLoad={() => setLoaded(true)}
          onError={() => setFailed(true)}
          className={`h-full w-full object-cover transition-opacity duration-1000 ${loaded ? 'opacity-100' : 'opacity-0'} ${imgClassName}`}
        />
      )}
    </div>
  )
}
