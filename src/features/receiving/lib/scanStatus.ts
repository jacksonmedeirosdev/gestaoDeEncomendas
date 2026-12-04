import type { ScanItemStatus, ScanResult } from '../../../types'

export function getScanItemStatus(
  result: Pick<
    ScanResult,
    'residentIdSugerido' | 'confidence' | 'enderecoCorrespondenteUnico'
  >,
): ScanItemStatus {
  return result.residentIdSugerido &&
    (result.enderecoCorrespondenteUnico || result.confidence >= 0.85)
    ? 'lido'
    : 'revisao'
}
