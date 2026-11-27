import type { ButtonHTMLAttributes, ReactNode } from 'react'
import { Spinner } from './Spinner'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode
  variant?: 'primary' | 'secondary' | 'danger'
  loading?: boolean
  error?: boolean
}

const variants = {
  primary: 'bg-primary text-spidey-white hover:bg-primary-hover',
  secondary: 'border border-secondary bg-surface text-secondary hover:bg-background',
  danger: 'bg-status-error text-spidey-white hover:bg-spidey-red-dark',
}

export function Button({
  children,
  variant = 'primary',
  loading = false,
  error = false,
  disabled,
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      aria-busy={loading}
      aria-invalid={error || undefined}
      className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-4 py-2 font-semibold outline-none transition focus-visible:ring-4 focus-visible:ring-accent/40 disabled:cursor-not-allowed disabled:opacity-50 ${variants[variant]} ${className}`}
      {...props}
    >
      {loading && <Spinner label="" size="small" />}
      {children}
    </button>
  )
}
