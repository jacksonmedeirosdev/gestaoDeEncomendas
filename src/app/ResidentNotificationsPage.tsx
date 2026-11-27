import { useMemo } from 'react'
import { PageContainer } from '../components/layout/PageContainer'
import { NotificationList } from '../features/resident-area/components/NotificationList'
import { useAppStore } from '../store/appStore'

export function ResidentNotificationsPage() {
  const currentUser = useAppStore((state) => state.currentUser)
  const residentId = currentUser?.residentId
  const allNotifications = useAppStore((state) => state.notifications)
  const notifications = useMemo(
    () =>
      allNotifications
        .filter((notification) => notification.residentId === residentId)
        .sort((a, b) => b.createdAt.localeCompare(a.createdAt)),
    [allNotifications, residentId],
  )
  const unreadCount = notifications.filter((item) => !item.read).length
  const markNotificationRead = useAppStore(
    (state) => state.markNotificationRead,
  )

  return (
    <PageContainer
      title="Notificações"
      description={
        unreadCount === 0
          ? 'Todas as notificações foram lidas.'
          : `${unreadCount} ${unreadCount === 1 ? 'notificação não lida' : 'notificações não lidas'}`
      }
    >
      <NotificationList
        notifications={notifications}
        onMarkRead={markNotificationRead}
      />
    </PageContainer>
  )
}
