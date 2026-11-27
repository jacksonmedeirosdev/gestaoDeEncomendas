import { useCallback } from 'react'
import { useAppStore } from '../../../store/appStore'
import type { UserRole } from '../../../types'
import { authService } from '../services/authService'

export function useAuth() {
  const currentUser = useAppStore((state) => state.currentUser)
  const loginToStore = useAppStore((state) => state.login)
  const logoutFromStore = useAppStore((state) => state.logout)

  const login = useCallback(
    (email: string, password: string, perfil: UserRole) => {
      const user = authService.login({ email, password, perfil })
      loginToStore(user)
      return user
    },
    [loginToStore],
  )

  const logout = useCallback(() => {
    logoutFromStore()
  }, [logoutFromStore])

  return { currentUser, login, logout }
}
