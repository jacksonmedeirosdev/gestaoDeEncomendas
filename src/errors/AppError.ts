/**
 * Classe padronizada para erros visíveis e erros técnicos da aplicação.
 */
import type { AppErrorCode, AppErrorContext } from '../types'
import { errorCatalog } from './errorCatalog'

export class AppError extends Error {
  readonly code: AppErrorCode
  readonly userMessage: string
  readonly technicalDetail?: string
  readonly context?: AppErrorContext

  constructor(
    code: AppErrorCode,
    technicalDetail?: string,
    context?: AppErrorContext,
  ) {
    super(errorCatalog[code].message)
    this.name = 'AppError'
    this.code = code
    this.userMessage = errorCatalog[code].message
    this.technicalDetail = technicalDetail
    this.context = context
  }
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof AppError) {
    return error.technicalDetail
      ? `${error.userMessage} Motivo: ${error.technicalDetail}`
      : error.userMessage
  }
  return error instanceof Error ? error.message : 'Ocorreu um erro inesperado.'
}
