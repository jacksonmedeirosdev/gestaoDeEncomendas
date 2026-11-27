interface ToastProps {
  message: string
  tone?: 'success' | 'error' | 'info'
  visible?: boolean
}

const tones = {
  success: 'bg-status-delivered',
  error: 'bg-status-error',
  info: 'bg-status-reading',
}

export function Toast({ message, tone = 'info', visible = true }: ToastProps) {
  if (!visible) return null
  return (
    <div
      role="status"
      className={`fixed bottom-4 right-4 z-50 max-w-sm rounded-lg px-4 py-3 text-spidey-white shadow-lg ${tones[tone]}`}
    >
      {message}
    </div>
  )
}
