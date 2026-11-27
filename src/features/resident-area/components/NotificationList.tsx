import { EmptyState } from '../../../components/ui/EmptyState'
import type { AppNotification } from '../../../types'

interface NotificationListProps {
  notifications: AppNotification[]
  onMarkRead: (notificationId: string) => void
}

export function NotificationList({
  notifications,
  onMarkRead,
}: NotificationListProps) {
  if (notifications.length === 0) {
    return (
      <EmptyState
        title="Nenhuma notificação"
        description="Novos avisos sobre suas encomendas aparecerão aqui."
      />
    )
  }

  return (
    <div className="space-y-3">
      {notifications.map((notification) => (
        <article
          key={notification.id}
          className={`rounded-xl border p-4 ${
            notification.read
              ? 'border-spidey-mist bg-surface'
              : 'border-accent bg-accent/10'
          }`}
        >
          <p className="font-semibold text-secondary">
            {notification.mensagem}
          </p>
          {!notification.read && (
            <button
              type="button"
              onClick={() => onMarkRead(notification.id)}
              className="mt-3 min-h-11 rounded-lg border border-secondary px-3 py-2 text-sm font-semibold text-secondary"
            >
              Marcar como lida
            </button>
          )}
        </article>
      ))}
    </div>
  )
}
