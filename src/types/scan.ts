export type ScanItemStatus =
  | 'na_fila'
  | 'lendo'
  | 'lido'
  | 'revisao'
  | 'erro'

export interface ExtractedLabelFields {
  nome?: string
  bloco?: string
  torre?: string
  apartamento?: string
  cep?: string
  transportadora?: string
  trackingCode?: string
}

export interface ResidentCandidate {
  residentId: string
  score: number
}

export interface ScanResult {
  rawText: string
  camposExtraidos: ExtractedLabelFields
  residentIdSugerido?: string
  confidence: number
  enderecoCorrespondenteUnico?: boolean
  candidatosAlternativos: ResidentCandidate[]
}

export interface ScanItem {
  id: string
  labelImage: string
  packageImage: string
  status: ScanItemStatus
  result?: ScanResult
  residentIdSelecionado?: string
  errorMessage?: string
  retryCount: number
}

export type ReceiveBatchStatus =
  | 'capturando'
  | 'revisando'
  | 'confirmado'

export interface ReceiveBatch {
  id: string
  items: ScanItem[]
  status: ReceiveBatchStatus
  createdAt: string
}
