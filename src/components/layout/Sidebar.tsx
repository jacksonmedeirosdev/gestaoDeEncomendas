import { NavLink } from 'react-router-dom'
import type { UserRole } from '../../types'
import { useAppStore } from '../../store/appStore'

interface SidebarProps {
  role: UserRole
}

const menus: Record<UserRole, { to: string; label: string }[]> = {
  portaria: [
    { to: '/portaria', label: 'Painel' },
    { to: '/portaria/receber', label: 'Receber' },
    { to: '/portaria/pendentes', label: 'Pendentes' },
    { to: '/portaria/moradores', label: 'Moradores' },
    { to: '/portaria/historico', label: 'Histórico' },
  ],
  morador: [
    { to: '/morador', label: 'Minhas encomendas' },
    { to: '/morador/notificacoes', label: 'Notificações' },
    { to: '/morador/historico', label: 'Histórico' },
  ],
}

export function Sidebar({ role }: SidebarProps) {
  const unreadCount = useAppStore((state) =>
    role === 'morador'
      ? state.notifications.filter(
          (notification) =>
            notification.residentId === state.currentUser?.residentId &&
            !notification.read,
        ).length
      : 0,
  )

  return (
    <aside className="overflow-x-auto border-b border-spidey-mist bg-surface px-3 py-2 md:w-56 md:flex-none md:border-b-0 md:border-r md:px-4 md:py-6">
      <nav aria-label="Menu principal" className="flex gap-2 md:flex-col">
        {menus[role].map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/portaria' || item.to === '/morador'}
            className={({ isActive }) =>
              `whitespace-nowrap rounded-lg px-3 py-3 text-sm font-semibold outline-none transition focus-visible:ring-4 focus-visible:ring-accent/40 ${
                isActive
                  ? 'bg-secondary text-spidey-white'
                  : 'text-text hover:bg-background'
              }`
            }
          >
            {item.label}
            {item.to === '/morador/notificacoes' && unreadCount > 0 && (
              <span
                aria-label={`${unreadCount} notificações não lidas`}
                className="ml-2 inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-primary px-1 text-xs text-spidey-white"
              >
                {unreadCount}
              </span>
            )}
          </NavLink>
        ))}
      </nav>
    </aside>
  )
}
