interface SpinnerProps {
  label?: string
  size?: 'small' | 'normal'
}

export function Spinner({ label = 'Carregando', size = 'normal' }: SpinnerProps) {
  return (
    <span className="inline-flex items-center gap-2" role="status">
      <span
        aria-hidden="true"
        className={`inline-block animate-spin rounded-full border-2 border-current border-r-transparent ${
          size === 'small' ? 'h-4 w-4' : 'h-6 w-6'
        }`}
      />
      {label && <span>{label}</span>}
    </span>
  )
}
