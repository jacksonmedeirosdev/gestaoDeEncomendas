export type AppNotificationType =
  | 'encomenda_recebida'
  | 'entrega_confirmada'

export interface AppNotification {
  id: string
  residentId: string
  tipo: AppNotificationType
  mensagem: string
  packageIds: string[]
  createdAt: string
  read: boolean
}
