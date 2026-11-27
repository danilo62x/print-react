import { useEffect, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import IconBase from './IconBase'

interface Props {
  open: boolean
  onClose: () => void
  title?: string
  subtitle?: string
  width?: 'sm' | 'md' | 'lg'
  children?: ReactNode
  footer?: ReactNode
}

const WIDTH_MAP = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-xl' } as const

/** Right-side slide-over panel (order detail, filters, etc.). */
export default function Drawer({ open, onClose, title, subtitle, width = 'md', children, footer }: Props) {
  useEffect(() => {
    if (!open) return
    document.body.style.overflow = 'hidden'
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    document.addEventListener('keydown', onKey)
    return () => {
      document.body.style.overflow = ''
      document.removeEventListener('keydown', onKey)
    }
  }, [open, onClose])

  if (!open) return null

  return createPortal(
    <div className="fixed inset-0 z-[80] flex justify-end">
      <div className="absolute inset-0 bg-gray-900/60 backdrop-blur-sm" onClick={onClose} />
      <div className={`surface-card relative flex h-full w-full ${WIDTH_MAP[width]} flex-col border-l shadow-theme-xl`}>
        <header className="flex items-start justify-between gap-3 border-b border-themed px-5 py-4">
          <div>
            {title && <h3 className="text-base font-semibold text-heading">{title}</h3>}
            {subtitle && <p className="mt-0.5 text-xs text-muted">{subtitle}</p>}
          </div>
          <button
            type="button"
            aria-label="Fechar"
            onClick={onClose}
            className="text-gray-400 transition hover:text-gray-600 dark:hover:text-gray-200"
          >
            <IconBase name="x" size={20} />
          </button>
        </header>
        <div className="flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer && <footer className="border-t border-themed px-5 py-4">{footer}</footer>}
      </div>
    </div>,
    document.body
  )
}
