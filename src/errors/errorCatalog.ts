import type { AppErrorCode } from '../types'

export interface ErrorCatalogEntry {
  message: string
}

export const errorCatalog: Record<AppErrorCode, ErrorCatalogEntry> = {
  OCR_FAILED: { message: 'Não foi possível ler a etiqueta. Tente fotografar novamente.' },
  NO_MATCH: { message: 'Não encontramos o morador correspondente. Faça a revisão manual.' },
  INVALID_IMAGE: { message: 'A imagem não é válida. Selecione uma foto legível.' },
  AUTH_INVALID: { message: 'E-mail ou senha inválidos.' },
  NETWORK_ERROR: { message: 'Não foi possível concluir a operação. Tente novamente.' },
  UNKNOWN_ERROR: { message: 'Ocorreu um erro inesperado. Tente novamente.' },
}
