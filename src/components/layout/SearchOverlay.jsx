import { useEffect, useRef, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { ArrowRight, X } from 'lucide-react'
import Drawer from './Drawer'
import { categoryPath, useCategories } from '../../lib/categories'

export default function SearchOverlay({ open, onClose }) {
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)
  const navigate = useNavigate()
  const categories = useCategories()

  useEffect(() => {
    if (open) {
      const t = setTimeout(() => inputRef.current?.focus(), 250)
      return () => clearTimeout(t)
    }
  }, [open])

  function submit(e) {
    e.preventDefault()
    const q = query.trim()
    if (!q) return
    navigate(`/shop?q=${encodeURIComponent(q)}`)
    setQuery('')
    onClose()
  }

  function go(to) {
    navigate(to)
    onClose()
  }

  return (
    <Drawer open={open} onClose={onClose} side="top" label="Search">
      <div className="container-luxe py-6 sm:py-10">
        <div className="flex justify-end">
          <button type="button" onClick={onClose} aria-label="Close search" className="-mr-2 p-2">
            <X size={20} strokeWidth={1.25} />
          </button>
        </div>
        <form onSubmit={submit} role="search" className="mx-auto mt-2 max-w-3xl">
          <label htmlFor="site-search" className="label text-espresso/70">
            Search the store
          </label>
          <div className="mt-4 flex items-center border-b border-espresso">
            <input
              ref={inputRef}
              id="site-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Title or author"
              className="w-full bg-transparent py-3 font-serif text-3xl placeholder:text-espresso/35 focus:outline-none sm:text-5xl"
              autoComplete="off"
            />
            <button type="submit" aria-label="Search" className="p-2">
              <ArrowRight size={22} strokeWidth={1.25} />
            </button>
          </div>
          {categories.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 pb-2">
              <span className="label text-espresso/70">Categories</span>
              {categories.slice(0, 8).map((c) => (
                <button key={c.slug} type="button" onClick={() => go(categoryPath(c.slug))} className="link-underline text-sm">
                  {c.title}
                </button>
              ))}
            </div>
          )}
        </form>
      </div>
    </Drawer>
  )
}
