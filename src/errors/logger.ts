/**
 * Logger central para registrar erros sem expor detalhes técnicos na interface.
 */
import { AppError } from './AppError'

export const logger = {
  error(error: unknown): void {
    if (error instanceof AppError) {
      console.error(
        `[${error.code}]`,
        error.technicalDetail ?? error.userMessage,
        error.context,
      )
      return
    }

    console.error('[UNKNOWN_ERROR]', error)
  },
}
