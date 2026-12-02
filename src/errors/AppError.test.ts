import { describe, expect, it } from 'vitest'
import { AppError, getErrorMessage } from './AppError'

describe('AppError', () => {
  it('retorna o código e a mensagem amigável configurados', () => {
    const error = new AppError('AUTH_INVALID', 'credenciais inválidas', {
      operacao: 'login',
    })

    expect(error).toBeInstanceOf(AppError)
    expect(error.code).toBe('AUTH_INVALID')
    expect(error.userMessage).toBe('E-mail ou senha inválidos.')
    expect(error.technicalDetail).toBe('credenciais inválidas')
  })

  it('exibe o motivo técnico junto da mensagem amigável', () => {
    const error = new AppError('OCR_FAILED', 'O serviço recusou a imagem.')

    expect(getErrorMessage(error)).toBe(
      'Não foi possível ler a etiqueta. Tente fotografar novamente. Motivo: O serviço recusou a imagem.',
    )
  })
})
