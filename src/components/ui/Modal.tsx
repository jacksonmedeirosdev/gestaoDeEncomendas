import { useEffect, useId, useRef, type ReactNode } from 'react'

interface ModalProps {
  open: boolean
  title: string
  children: ReactNode
  onClose: () => void
  size?: 'default' | 'large'
}

export function Modal({
  open,
  title,
  children,
  onClose,
  size = 'default',
}: ModalProps) {
  const titleId = useId()
  const closeButtonRef = useRef<HTMLButtonElement>(null)

  useEffect(() => {
    if (!open) return
    closeButtonRef.current?.focus()
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleEscape)
    return () => document.removeEventListener('keydown', handleEscape)
  }, [open, onClose])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-spidey-black/60 p-4">
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`w-full rounded-xl bg-surface p-6 text-text shadow-xl ${
          size === 'large' ? 'max-h-[90vh] max-w-6xl overflow-y-auto' : 'max-w-md'
        }`}
      >
        <div className="flex items-start justify-between gap-4">
          <h2 id={titleId} className="text-xl font-bold text-secondary">
            {title}
          </h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="min-h-11 min-w-11 rounded-lg text-2xl leading-none outline-none focus-visible:ring-4 focus-visible:ring-accent/40"
          >
            ×
          </button>
        </div>
        <div className="mt-4">{children}</div>
      </section>
    </div>
  )
}
