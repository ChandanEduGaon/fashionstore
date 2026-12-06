import { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion } from 'framer-motion'

/** Accessible slide-in panel with backdrop, Escape to close and scroll lock. */
export default function Drawer({ open, onClose, side = 'right', label, children, className = '' }) {
  useEffect(() => {
    if (!open) return
    const onKey = (e) => e.key === 'Escape' && onClose()
    const prev = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = prev
      window.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  const from = side === 'right' ? '100%' : side === 'left' ? '-100%' : 0
  const positions = {
    right: 'inset-y-0 right-0 w-full max-w-[440px]',
    left: 'inset-y-0 left-0 w-[88%] max-w-[380px]',
    top: 'inset-x-0 top-0',
  }

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label={label}>
          <motion.div
            className="absolute inset-0 bg-espresso/40 backdrop-blur-[2px]"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
          />
          <motion.div
            className={`absolute flex flex-col bg-ivory ${positions[side]} ${className}`}
            initial={side === 'top' ? { y: '-100%' } : { x: from }}
            animate={side === 'top' ? { y: 0 } : { x: 0 }}
            exit={side === 'top' ? { y: '-100%' } : { x: from }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body,
  )
}
