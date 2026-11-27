import { AppError } from '../../../errors/AppError'
import { seedResidents } from '../../../data/seed'
import type { ScanResult } from '../../../types'
import { matchResident } from '../lib/matchResident'
import { parseLabel } from '../lib/parseLabel'
import type { LabelReader } from './labelReader'

export class AiReader implements LabelReader {
  private readonly endpoint: string
  private readonly timeoutMs: number

  constructor(endpoint = '/api/label-reader', timeoutMs = 15000) {
    this.endpoint = endpoint
    this.timeoutMs = timeoutMs
  }

  async read(labelImage: string): Promise<ScanResult> {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), this.timeoutMs)

    try {
      const response = await fetch(this.endpoint, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ image: labelImage }),
        signal: controller.signal,
      })
      if (!response.ok) {
        if (response.status === 429) {
          throw new AppError('NETWORK_ERROR', 'Limite da camada gratuita atingido')
        }
        throw new AppError('OCR_FAILED', `Endpoint retornou ${response.status}`)
      }
      const extracted = (await response.json()) as Pick<
        ScanResult,
        'rawText' | 'camposExtraidos' | 'confidence'
      >
      const camposExtraidos = {
        ...parseLabel(extracted.rawText),
        ...extracted.camposExtraidos,
      }
      const match = matchResident(camposExtraidos, seedResidents)

      return {
        rawText: extracted.rawText,
        camposExtraidos,
        residentIdSugerido: match.residentIdSugerido,
        confidence: Math.min(1, (extracted.confidence + match.confidence) / 2),
        candidatosAlternativos: match.candidatosAlternativos,
      }
    } catch (error) {
      if (error instanceof AppError) throw error
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new AppError('NETWORK_ERROR', 'Tempo limite ao consultar o leitor por IA')
      }
      throw new AppError('NETWORK_ERROR', 'Falha de rede ao consultar o leitor por IA')
    } finally {
      clearTimeout(timeout)
    }
  }
}
