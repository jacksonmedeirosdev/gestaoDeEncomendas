export type UserRole = 'portaria' | 'morador'

export interface User {
  id: string
  nome: string
  email: string
  perfil: UserRole
  residentId?: string
}
