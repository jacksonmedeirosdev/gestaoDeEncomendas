import { useEffect, useState } from 'react'
import { useAppStore } from '../../../store/appStore'
import { logger } from '../../../errors/logger'
import { getErrorMessage } from '../../../errors/AppError'
import type { ScanItem } from '../../../types'
import { TesseractReader } from '../services/tesseractReader'
import { AiReader } from '../services/aiReader'
import { FallbackReader } from '../services/fallbackReader'
import { ScanQueue, type QueueItem } from '../services/scanQueue'
import { getScanItemStatus } from '../lib/scanStatus'

export function useScanQueue(concurrency = 3) {
  const updateScanItem = useAppStore((state) => state.updateScanItem)
  const [queue] = useState(
    () =>
      new ScanQueue(
        new FallbackReader(
          new TesseractReader(() => useAppStore.getState().residents),
          new AiReader(
            '/api/label-reader',
            15000,
            () => useAppStore.getState().residents,
          ),
          0.6,
        ),
        concurrency,
        {
          onItemStart: (itemId) => {
            updateScanItem(itemId, { status: 'lendo' })
          },
          onItemSuccess: (itemId, result) => {
            updateScanItem(itemId, {
              status: getScanItemStatus(result),
              result,
              residentIdSelecionado: result.residentIdSugerido,
              errorMessage: undefined,
            })
          },
          onItemError: (itemId, error) => {
            logger.error(error)
            updateScanItem(itemId, {
              status: 'erro',
              errorMessage: getErrorMessage(error),
            })
          },
        },
      ),
  )

  useEffect(
    () => () => {
      queue.cancelAll()
    },
    [queue],
  )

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
