import type { InputHTMLAttributes } from 'react'
import { useId } from 'react'

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string
  error?: string
}

export function Input({ label, error, id, className = '', ...props }: InputProps) {
  const generatedId = useId()
  const inputId = id ?? generatedId
  const errorId = `${inputId}-erro`

  return (
    <div className="space-y-1">
      <label htmlFor={inputId} className="block text-sm font-semibold text-text">
        {label}
      </label>
      <input
        id={inputId}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
        className={`min-h-11 w-full rounded-lg border bg-surface px-3 py-2 text-text outline-none transition placeholder:text-spidey-ink/60 focus-visible:ring-4 focus-visible:ring-accent/40 ${
          error ? 'border-status-error' : 'border-spidey-mist'
        } ${className}`}
        {...props}
      />
      {error && (
        <p id={errorId} role="alert" className="text-sm font-semibold text-status-error">
          {error}
        </p>
      )}
    </div>
  )
}
