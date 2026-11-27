import { useEffect, useState } from 'react'
import { useAppStore } from '../../../store/appStore'
import type { ScanItem } from '../../../types'
import { TesseractReader } from '../services/tesseractReader'
import { AiReader } from '../services/aiReader'
import { FallbackReader } from '../services/fallbackReader'
import { ScanQueue, type QueueItem } from '../services/scanQueue'

export function useScanQueue(concurrency = 3) {
  const updateScanItem = useAppStore((state) => state.updateScanItem)
  const [queue] = useState(
    () => new ScanQueue(
      new FallbackReader(
        new TesseractReader(),
        new AiReader(),
        0.6,
      ),
      concurrency,
      {
        onItemStart: (itemId) => {
          updateScanItem(itemId, { status: 'lendo' })
        },
        onItemSuccess: (itemId, result) => {
          updateScanItem(itemId, {
            status: result.confidence >= 0.85
              ? 'lido'
              : result.confidence >= 0.6
                ? 'revisao'
                : 'revisao',
            result,
            residentIdSelecionado: result.residentIdSugerido,
            errorMessage: undefined,
          })
        },
        onItemError: (itemId, error) => {
          updateScanItem(itemId, {
            status: 'erro',
            errorMessage: error.message,
          })
        },
      },
    ),
  )

  useEffect(() => () => {
    queue.cancelAll()
  }, [queue])

  const enqueue = (item: ScanItem) => {
    const queueItem: QueueItem = {
      id: item.id,
      labelImage: item.labelImage,
      retryCount: item.retryCount,
    }
    queue.enqueue(queueItem)
  }

  const retry = (item: ScanItem) => {
    updateScanItem(item.id, {
      status: 'na_fila',
      retryCount: item.retryCount + 1,
      errorMessage: undefined,
    })
    queue.retry({
      id: item.id,
      labelImage: item.labelImage,
      retryCount: item.retryCount,
    })
  }

  const cancel = (itemId: string) => {
    queue.cancel(itemId)
  }

  return { enqueue, retry, cancel }
}
