import { Outlet, useNavigate } from 'react-router-dom'
import type { UserRole } from '../../types'
import { useAuth } from '../../features/auth/hooks/useAuth'
import { Header } from './Header'
import { Sidebar } from './Sidebar'

interface ProfileLayoutProps {
  role: UserRole
}

export function ProfileLayout({ role }: ProfileLayoutProps) {
  const { currentUser, logout } = useAuth()
  const navigate = useNavigate()

  if (!currentUser) return null

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-background text-text">
      <a
        href="#conteudo-principal"
        className="fixed left-4 top-4 z-[60] -translate-y-24 rounded-lg bg-secondary px-4 py-3 font-semibold text-spidey-white focus:translate-y-0"
      >
        Pular para o conteúdo
      </a>
      <Header user={currentUser} onLogout={handleLogout} />
      <div className="flex min-h-[calc(100vh-65px)] flex-col md:flex-row">
        <Sidebar role={role} />
        <Outlet />
      </div>
    </div>
  )
}
