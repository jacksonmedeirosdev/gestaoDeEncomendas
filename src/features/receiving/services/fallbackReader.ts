import type { ScanResult } from '../../../types'
import type { LabelReader } from './labelReader'

export class FallbackReader implements LabelReader {
  private readonly localReader: LabelReader
  private readonly aiReader: LabelReader
  private readonly confidenceThreshold: number

  constructor(
    localReader: LabelReader,
    aiReader: LabelReader,
    confidenceThreshold = 0.6,
  ) {
    this.localReader = localReader
    this.aiReader = aiReader
    this.confidenceThreshold = confidenceThreshold
  }

  async read(labelImage: string): Promise<ScanResult> {
    const localResult = await this.localReader.read(labelImage)
    if (
      localResult.residentIdSugerido &&
      (localResult.enderecoCorrespondenteUnico ||
        localResult.confidence >= this.confidenceThreshold)
    ) {
      return localResult
    }
    return this.aiReader.read(labelImage)
  }
}
