import type { ScanItemStatus, ScanResult } from '../../../types'

export function getScanItemStatus(
  result: Pick<ScanResult, 'residentIdSugerido' | 'confidence'>,
): ScanItemStatus {
  return result.residentIdSugerido && result.confidence >= 0.85
    ? 'lido'
    : 'revisao'
}
