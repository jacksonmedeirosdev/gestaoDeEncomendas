import { describe, expect, it } from 'vitest'
import { AppError } from '../../../errors/AppError'
import { authService, TEST_PASSWORD } from './authService'

describe('authService', () => {
  it('retorna o porteiro ao informar credenciais corretas', () => {
    const user = authService.login({
      email: 'portaria@teste.com',
      password: TEST_PASSWORD,
      perfil: 'portaria',
    })

    expect(user.perfil).toBe('portaria')
  })

  it('retorna o morador ao informar credenciais corretas', () => {
    const user = authService.login({
      email: 'morador@teste.com',
      password: TEST_PASSWORD,
      perfil: 'morador',
    })

    expect(user.perfil).toBe('morador')
    expect(user.residentId).toBe('resident-1')
  })

  it('lança AppError com AUTH_INVALID para credenciais inválidas', () => {
    try {
      authService.login({
        email: 'incorreto@teste.com',
        password: 'errada',
        perfil: 'morador',
      })
      throw new Error('Era esperado um AppError')
    } catch (error) {
      expect(error).toBeInstanceOf(AppError)
      if (error instanceof AppError) {
        expect(error.code).toBe('AUTH_INVALID')
        expect(error.userMessage).toBe('E-mail ou senha inválidos.')
      }
    }
  })
})
