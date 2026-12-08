import { useState } from 'react'
import { Download, LoaderCircle } from 'lucide-react'
import { requestDownload } from '../../lib/shop'
import Wrappable from '../ui/Wrappable'

const date = (v) => new Date(v).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })

/**
 * Download buttons for one order item's files.
 * Each click asks the backend for a fresh one-time link (valid 5 minutes) and opens it; links are never stored or shown.
 */
export default function DownloadList({ orderId, downloads, compact = false }) {
  const [busy, setBusy] = useState(null) // file id being requested
  const [left, setLeft] = useState({}) // file id → downloads left, after a click
  const [errors, setErrors] = useState({}) // file id → message

  if (!downloads) return null
  if (!downloads.available) {
    return <p className="text-sm text-espresso/75">{downloads.message || 'Downloads aren’t available for this product any more.'}</p>
  }
  if (!downloads.files.length) {
    return <p className="text-sm text-espresso/75">Your files are being prepared. Refresh this page in a minute.</p>
  }

  async function start(file) {
    if (busy) return
    setBusy(file.id)
    setErrors((e) => ({ ...e, [file.id]: null }))
    try {
      const r = await requestDownload(orderId, file.id)
      if (r.downloadsLeft != null) setLeft((l) => ({ ...l, [file.id]: r.downloadsLeft }))
      window.location.href = r.url
    } catch (err) {
      setErrors((e) => ({ ...e, [file.id]: err.message }))
    } finally {
      setBusy(null)
    }
  }

  return (
    <div>
      <ul className="divide-y divide-champagne/30">
        {downloads.files.map((f) => {
          const remaining = left[f.id] ?? f.left
          const usedUp = remaining === 0
          return (
            <li key={f.id} className={`flex items-center justify-between gap-4 ${compact ? 'py-3' : 'py-4'}`}>
              <div className="min-w-0">
                <p className="text-sm leading-snug"><Wrappable text={f.name} /></p>
                <p className="mt-1 text-xs text-espresso/70">
                  {[f.format, f.size, remaining != null && `${remaining} ${remaining === 1 ? 'download' : 'downloads'} left`].filter(Boolean).join(' · ')}
                </p>
                {errors[f.id] && (
                  <p className="mt-1 text-xs text-espresso" role="alert">
                    {errors[f.id]}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => start(f)}
                disabled={Boolean(busy) || usedUp}
                className="btn-primary min-h-11 shrink-0 gap-2 px-5"
                aria-label={`Download ${f.name}`}
              >
                {busy === f.id ? <LoaderCircle size={14} className="animate-spin" aria-hidden /> : <Download size={14} aria-hidden />}
                {usedUp ? 'Limit reached' : 'Download'}
              </button>
            </li>
          )
        })}
      </ul>
      {downloads.accessExpiresAt && <p className="mt-2 text-xs text-espresso/70">Available to download until {date(downloads.accessExpiresAt)}.</p>}
    </div>
  )
}
