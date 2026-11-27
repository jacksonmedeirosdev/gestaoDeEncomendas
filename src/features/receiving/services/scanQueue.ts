import type { ScanResult } from '../../../types'
import type { LabelReader } from './labelReader'

export interface QueueItem {
  id: string
  labelImage: string
  retryCount: number
}

export interface ScanQueueCallbacks {
  onItemStart?: (itemId: string) => void
  onItemSuccess?: (itemId: string, result: ScanResult) => void
  onItemError?: (itemId: string, error: Error) => void
  onQueueDrain?: () => void
}

export class ScanQueue {
  private readonly waiting: QueueItem[] = []
  private readonly canceled = new Set<string>()
  private activeCount = 0
  private readonly maxRetries = 2

  private readonly reader: LabelReader
  private readonly concurrency: number
  private readonly callbacks: ScanQueueCallbacks

  constructor(
    reader: LabelReader,
    concurrency = 3,
    callbacks: ScanQueueCallbacks = {},
  ) {
    this.reader = reader
    this.concurrency = concurrency
    this.callbacks = callbacks
  }

  enqueue(item: QueueItem): void {
    this.waiting.push(item)
    this.drain()
  }

  retry(item: QueueItem): void {
    if (item.retryCount >= this.maxRetries) return
    this.canceled.delete(item.id)
    this.enqueue({ ...item, retryCount: item.retryCount + 1 })
  }

  cancel(itemId: string): void {
    this.canceled.add(itemId)
  }

  cancelAll(): void {
    for (const item of this.waiting) this.canceled.add(item.id)
    this.waiting.length = 0
  }

  getActiveCount(): number {
    return this.activeCount
  }

  private drain(): void {
    while (this.activeCount < this.concurrency) {
      const item = this.waiting.shift()
      if (!item) break
      if (this.canceled.has(item.id)) continue
      void this.run(item)
    }
  }

  private async run(item: QueueItem): Promise<void> {
    this.activeCount++
    this.callbacks.onItemStart?.(item.id)

    try {
      const result = await this.reader.read(item.labelImage)
      if (!this.canceled.has(item.id)) {
        this.callbacks.onItemSuccess?.(item.id, result)
      }
    } catch (error) {
      if (item.retryCount < this.maxRetries && !this.canceled.has(item.id)) {
        await new Promise((resolve) => setTimeout(resolve, 250 * (item.retryCount + 1)))
        this.waiting.unshift({ ...item, retryCount: item.retryCount + 1 })
      } else if (!this.canceled.has(item.id)) {
        this.callbacks.onItemError?.(
          item.id,
          error instanceof Error ? error : new Error('Falha na leitura'),
        )
      }
    } finally {
      this.activeCount--
      this.drain()
      if (this.waiting.length === 0 && this.activeCount === 0) {
        this.callbacks.onQueueDrain?.()
      }
    }
  }
}
