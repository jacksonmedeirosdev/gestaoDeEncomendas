import { AppError } from '../../../errors/AppError'
import { seedResidents } from '../../../data/seed'
import type { Resident, ScanResult } from '../../../types'
import { matchResident } from '../lib/matchResident'
import { parseLabel } from '../lib/parseLabel'
import type { LabelReader } from './labelReader'

export class AiReader implements LabelReader {
  private readonly endpoint: string
  private readonly timeoutMs: number
  private readonly getResidents: () => Resident[]

  constructor(
    endpoint = '/api/label-reader',
    timeoutMs = 15000,
    getResidents: () => Resident[] = () => seedResidents,
  ) {
    this.endpoint = endpoint
    this.timeoutMs = timeoutMs
    this.getResidents = getResidents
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
        const body: unknown = await response.json().catch(() => null)
        const serverMessage =
          body &&
          typeof body === 'object' &&
          'message' in body &&
          typeof body.message === 'string'
            ? body.message.trim()
            : ''
        const detail = serverMessage
          ? serverMessage
          : `O serviço respondeu com o código HTTP ${response.status}.`
        throw new AppError(
          response.status === 429 ? 'NETWORK_ERROR' : 'OCR_FAILED',
          detail,
        )
      }
      const extracted = (await response.json()) as Pick<
        ScanResult,
        'rawText' | 'camposExtraidos' | 'confidence'
      >
      const camposExtraidos = {
        ...parseLabel(extracted.rawText),
        ...extracted.camposExtraidos,
      }
      const match = matchResident(camposExtraidos, this.getResidents())

      return {
        rawText: extracted.rawText,
        camposExtraidos,
        residentIdSugerido: match.residentIdSugerido,
        enderecoCorrespondenteUnico: match.enderecoCorrespondenteUnico,
        confidence: Math.min(1, (extracted.confidence + match.confidence) / 2),
        candidatosAlternativos: match.candidatosAlternativos,
      }
    } catch (error) {
      if (error instanceof AppError) throw error
      if (error instanceof DOMException && error.name === 'AbortError') {
        throw new AppError(
          'NETWORK_ERROR',
          'Tempo limite ao consultar o leitor por IA',
        )
      }
      const detail = error instanceof Error ? ` ${error.message}` : ''
      throw new AppError(
        'NETWORK_ERROR',
        `Falha de rede ao consultar o leitor por IA.${detail}`,
      )
    } finally {
      clearTimeout(timeout)
    }
  }
}
