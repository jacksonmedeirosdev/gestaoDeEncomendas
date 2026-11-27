export type AppErrorCode =
  | 'OCR_FAILED'
  | 'NO_MATCH'
  | 'INVALID_IMAGE'
  | 'AUTH_INVALID'
  | 'NETWORK_ERROR'
  | 'UNKNOWN_ERROR'

export interface AppErrorContext {
  operacao: string
  itemId?: string
  [chave: string]: string | undefined
}
