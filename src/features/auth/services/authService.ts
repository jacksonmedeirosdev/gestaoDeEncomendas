import { seedUsers } from '../../../data/seed'
import { AppError } from '../../../errors/AppError'
import type { User, UserRole } from '../../../types'

export const TEST_PASSWORD = '12345'

export interface LoginCredentials {
  email: string
  password: string
  perfil: UserRole
}

export const authService = {
  login({ email, password, perfil }: LoginCredentials): User {
    const user = seedUsers.find(
      (candidate) =>
        candidate.email.toLowerCase() === email.trim().toLowerCase() &&
        candidate.perfil === perfil,
    )

    if (!user || password !== TEST_PASSWORD) {
      throw new AppError('AUTH_INVALID', 'Credenciais ou perfil inválidos', {
        operacao: 'login',
      })
    }

    return user
  },
}
