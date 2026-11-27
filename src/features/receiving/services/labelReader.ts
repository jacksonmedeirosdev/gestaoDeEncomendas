import type { ScanResult } from '../../../types'

export interface LabelReader {
  read(labelImage: string): Promise<ScanResult>
}
