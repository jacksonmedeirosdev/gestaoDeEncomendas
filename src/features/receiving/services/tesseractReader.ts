import { recognize } from 'tesseract.js'
import { AppError } from '../../../errors/AppError'
import { seedResidents } from '../../../data/seed'
import type { Resident, ScanResult } from '../../../types'
import { matchResident } from '../lib/matchResident'
import { parseLabel } from '../lib/parseLabel'
import type { LabelReader } from './labelReader'

export class TesseractReader implements LabelReader {
  private readonly getResidents: () => Resident[]

  constructor(getResidents: () => Resident[] = () => seedResidents) {
    this.getResidents = getResidents
  }

  async read(labelImage: string): Promise<ScanResult> {
    try {
      const recognized = await recognize(labelImage, 'por')
      const rawText = recognized.data.text.trim()
      if (!rawText) {
        throw new AppError('OCR_FAILED', 'O motor não encontrou texto')
      }

      const camposExtraidos = parseLabel(rawText)
      const match = matchResident(camposExtraidos, this.getResidents())
      return {
        rawText,
        camposExtraidos,
        residentIdSugerido: match.residentIdSugerido,
        enderecoCorrespondenteUnico: match.enderecoCorrespondenteUnico,
        confidence: Math.min(
          1,
          (recognized.data.confidence / 100 + match.confidence) / 2,
        ),
        candidatosAlternativos: match.candidatosAlternativos,
      }
    } catch (error) {
      if (error instanceof AppError) throw error
      throw new AppError('OCR_FAILED', error instanceof Error ? error.message : 'Falha do Tesseract')
    }
  }
}
