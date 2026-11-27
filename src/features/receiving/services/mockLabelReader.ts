import type { ScanResult } from '../../../types'
import type { LabelReader } from './labelReader'

export class MockLabelReader implements LabelReader {
  async read(labelImage: string): Promise<ScanResult> {
    await new Promise((resolve) => setTimeout(resolve, 600))
    const randomFailure = labelImage.includes('aleatorio') && Math.random() < 0.12
    if (labelImage.includes('erro') || randomFailure) {
      throw new Error('Falha simulada do leitor')
    }
    if (labelImage.includes('baixa')) {
      return {
        rawText: 'Destinatario Marcos Lima Bloco C Apartamento 301',
        camposExtraidos: { nome: 'Marcos Lima', bloco: 'C', apartamento: '301' },
        confidence: 0.55,
        candidatosAlternativos: [],
      }
    }
    return {
      rawText: 'Destinatario Ana Souza Bloco A Apartamento 101',
      camposExtraidos: { nome: 'Ana Souza', bloco: 'A', apartamento: '101' },
      residentIdSugerido: 'resident-1',
      confidence: 0.92,
      candidatosAlternativos: [],
    }
  }
}
