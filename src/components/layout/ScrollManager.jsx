import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

/** Scroll to top on navigation, or to the #hash target when one is present. */
export default function ScrollManager() {
  const { pathname, search, hash } = useLocation()
  useEffect(() => {
    if (hash) {
      const t = setTimeout(() => document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: 'smooth' }), 120)
      return () => clearTimeout(t)
    }
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname, search, hash])
  return null
}
