import { Navigate, Outlet } from 'react-router-dom'
import type { UserRole } from '../../../types'
import { useAuth } from '../hooks/useAuth'

interface ProtectedRouteProps {
  role: UserRole
}

export function ProtectedRoute({ role }: ProtectedRouteProps) {
  const { currentUser } = useAuth()

  if (!currentUser) {
    return <Navigate to="/login" replace />
  }
  if (currentUser.perfil !== role) {
    return (
      <Navigate
        to={currentUser.perfil === 'portaria' ? '/portaria' : '/morador'}
        replace
      />
    )
  }
  return <Outlet />
}
