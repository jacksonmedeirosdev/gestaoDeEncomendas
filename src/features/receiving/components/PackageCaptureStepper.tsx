import { useState } from 'react'
import { Button } from '../../../components/ui/Button'
import { getErrorMessage } from '../../../errors/AppError'
import { useAppStore } from '../../../store/appStore'
import type { ScanItem } from '../../../types'
import { useScanQueue } from '../hooks/useScanQueue'
import { imagePreprocess } from '../lib/imagePreprocess'
import { CameraCapture } from './CameraCapture'

export function PackageCaptureStepper() {
  const [step, setStep] = useState<'etiqueta' | 'pacote'>('etiqueta')
  const [labelImage, setLabelImage] = useState<string | null>(null)
  const [packageImage, setPackageImage] = useState<string | null>(null)
  const [processing, setProcessing] = useState(false)
  const [processingError, setProcessingError] = useState<string | null>(null)
  const startBatch = useAppStore((state) => state.startBatch)
  const addScanItem = useAppStore((state) => state.addScanItem)
  const batch = useAppStore((state) => state.batch)
  const { enqueue } = useScanQueue(3)

  const toPreprocessedDataUrl = async (file: File) => {
    const processed = await imagePreprocess(file)
    return processed.dataUrl
  }

  const handleLabel = async (file: File) => {
    setProcessing(true)
    setProcessingError(null)
    try {
      setLabelImage(await toPreprocessedDataUrl(file))
      setStep('pacote')
    } catch (error) {
      setProcessingError(getErrorMessage(error))
    } finally {
      setProcessing(false)
    }
  }

  const handlePackage = async (file: File) => {
    setProcessing(true)
    setProcessingError(null)
    try {
      setPackageImage(await toPreprocessedDataUrl(file))
    } catch (error) {
      setProcessingError(getErrorMessage(error))
    } finally {
      setProcessing(false)
    }
  }

  const reset = () => {
    setLabelImage(null)
    setPackageImage(null)
    setProcessingError(null)
    setStep('etiqueta')
  }

  const sendToQueue = () => {
    if (!labelImage || !packageImage) return
    if (batch.items.length === 0 && batch.status === 'confirmado') {
      startBatch()
    }

    const item: ScanItem = {
      id: `scan-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      labelImage,
      packageImage,
      status: 'na_fila',
      retryCount: 0,
    }
    addScanItem(item)
    enqueue(item)
    reset()
  }

  return (
    <section className="space-y-4 rounded-xl border border-spidey-mist bg-surface p-4">
      {processingError && (
        <p
          role="alert"
          className="rounded-lg border border-status-error bg-background p-3 text-sm font-semibold text-status-error"
        >
          {processingError}
        </p>
      )}
      <div
        className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3"
        aria-label="Etapas da captura"
      >
        <span
          className={`rounded-full px-3 py-1 text-sm font-semibold ${step === 'etiqueta' ? 'bg-primary text-white' : 'bg-status-queued text-text'}`}
        >
          1. Etiqueta
        </span>
        <span
          className={`rounded-full px-3 py-1 text-sm font-semibold ${step === 'pacote' ? 'bg-primary text-white' : 'bg-status-queued text-text'}`}
        >
          2. Pacote
        </span>
      </div>

      {step === 'etiqueta' ? (
        <CameraCapture
          label="Foto da etiqueta"
          onCapture={(file) => void handleLabel(file)}
        />
      ) : (
        <div className="space-y-4">
          {labelImage && (
            <img
              src={labelImage}
              alt="Prévia da etiqueta"
              className="max-h-48 w-full rounded-lg object-contain bg-background"
            />
          )}
          {!packageImage ? (
            <CameraCapture
              label="Foto do pacote"
              onCapture={(file) => void handlePackage(file)}
            />
          ) : (
            <div className="space-y-3">
              <img
                src={packageImage}
                alt="Prévia do pacote"
                className="max-h-48 w-full rounded-lg object-contain bg-background"
              />
              <div className="flex flex-wrap gap-2">
                <Button onClick={sendToQueue} loading={processing}>
                  Enviar para a fila
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => setPackageImage(null)}
                >
                  Refazer foto do pacote
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setLabelImage(null)
                    setPackageImage(null)
                    setStep('etiqueta')
                  }}
                >
                  Refazer etiqueta
                </Button>
              </div>
            </div>
          )}
        </div>
      )}

      {batch.items.length > 0 && (
        <Button variant="secondary" onClick={reset}>
          Cancelar este pacote
        </Button>
      )}
    </section>
  )
}
