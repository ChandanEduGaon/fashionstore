import { useEffect } from 'react'

const BASE = 'Ivana’s Store'

export function useDocumentTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} — ${BASE}` : `${BASE} — Considered Womenswear`
  }, [title])
}
