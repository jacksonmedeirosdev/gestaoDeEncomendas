export type PackageStatus = 'pendente' | 'entregue'

export interface Package {
  id: string
  residentId: string
  status: PackageStatus
  labelImage: string
  packageImage: string
  rawText: string
  transportadora?: string
  trackingCode?: string
  receivedAt: string
  deliveredAt?: string
  deliveredTo?: string
  batchId: string
  pickupOnTheWay?: boolean
}
