import { describe, expect, it } from 'vitest'
import type { AppErrorCode } from '../types'
import { AppError } from './AppError'
import { errorCatalog } from './errorCatalog'

const codes: AppErrorCode[] = [
  'OCR_FAILED',
  'NO_MATCH',
  'INVALID_IMAGE',
  'AUTH_INVALID',
  'NETWORK_ERROR',
  'UNKNOWN_ERROR',
]

describe('catálogo de erros', () => {
  it('fornece mensagem amigável para todos os códigos', () => {
    for (const code of codes) {
      expect(errorCatalog[code].message.trim()).not.toBe('')
      expect(new AppError(code).userMessage).toBe(errorCatalog[code].message)
    }
  })
})
