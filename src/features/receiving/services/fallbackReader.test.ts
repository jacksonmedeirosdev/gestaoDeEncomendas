import { describe, expect, it, vi } from 'vitest'
import type { ScanResult } from '../../../types'
import type { LabelReader } from './labelReader'
import { FallbackReader } from './fallbackReader'

function scanResult(
  confidence: number,
  residentIdSugerido?: string,
): ScanResult {
  return {
    rawText: 'texto',
    camposExtraidos: {},
    confidence,
    residentIdSugerido,
    candidatosAlternativos: [],
  }
}

describe('FallbackReader', () => {
  it('não chama a IA quando o Tesseract alcança o limiar', async () => {
    const localReader: LabelReader = {
      read: vi.fn(async () => scanResult(0.85, 'resident-1')),
    }
    const aiReader: LabelReader = {
      read: vi.fn(async () => scanResult(0.99, 'resident-1')),
    }
    const reader = new FallbackReader(localReader, aiReader, 0.6)
    await reader.read('foto')
    expect(localReader.read).toHaveBeenCalledOnce()
    expect(aiReader.read).not.toHaveBeenCalled()
  })

  it('chama a IA apenas abaixo do limiar', async () => {
    const localReader: LabelReader = {
      read: vi.fn(async () => scanResult(0.59)),
    }
    const aiReader: LabelReader = {
      read: vi.fn(async () => scanResult(0.91)),
    }
    const reader = new FallbackReader(localReader, aiReader, 0.6)
    const result = await reader.read('foto')
    expect(result.confidence).toBe(0.91)
    expect(aiReader.read).toHaveBeenCalledOnce()
  })

  it('chama a IA quando a leitura local não identifica um morador, mesmo com confiança alta', async () => {
    const localReader: LabelReader = {
      read: vi.fn(async () => scanResult(0.95)),
    }
    const aiReader: LabelReader = {
      read: vi.fn(async () => scanResult(0.99, 'resident-1')),
    }
    const reader = new FallbackReader(localReader, aiReader, 0.6)

    const result = await reader.read('foto')

    expect(result.residentIdSugerido).toBe('resident-1')
    expect(aiReader.read).toHaveBeenCalledOnce()
  })
})
