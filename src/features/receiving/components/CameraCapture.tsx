import { useEffect, useRef, useState, type ChangeEvent } from 'react'
import { Button } from '../../../components/ui/Button'
import { useCamera } from '../hooks/useCamera'

interface CameraCaptureProps {
  onCapture: (file: File) => void
  label?: string
}

export function CameraCapture({
  onCapture,
  label = 'Fotografar etiqueta',
}: CameraCaptureProps) {
  const videoRef = useRef<HTMLVideoElement>(null)
  const { stream, error, start, stop, capture, preprocessFile } = useCamera()
  const [capturing, setCapturing] = useState(false)
  const [captureError, setCaptureError] = useState<string | null>(null)

  useEffect(() => {
    if (videoRef.current && stream) {
      videoRef.current.srcObject = stream
    }
  }, [stream])

  useEffect(() => () => stop(), [stop])

  const handleCapture = async () => {
    if (!videoRef.current) return
    setCapturing(true)
    setCaptureError(null)
    try {
      const processed = await capture(videoRef.current)
      const response = await fetch(processed.dataUrl)
      const blob = await response.blob()
      onCapture(
        new File([blob], `captura-${Date.now()}.jpg`, { type: 'image/jpeg' }),
      )
    } catch (captureError) {
      const message =
        captureError instanceof Error
          ? captureError.message
          : 'Não foi possível capturar.'
      setCaptureError(message)
    } finally {
      setCapturing(false)
    }
  }

  const handleFile = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (!file) return
    setCaptureError(null)
    try {
      await preprocessFile(file)
      onCapture(file)
    } catch (uploadError) {
      setCaptureError(
        uploadError instanceof Error
          ? uploadError.message
          : 'Não foi possível usar o arquivo.',
      )
    }
  }

  return (
    <div className="space-y-3">
      <p className="font-semibold text-text">{label}</p>
      <p className="text-sm text-text">
        Enquadre a etiqueta inteira, com o nome do destinatário e o endereço
        visíveis.
      </p>
      {stream ? (
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className="mx-auto aspect-[3/4] max-h-[70dvh] w-full max-w-md rounded-lg bg-black object-contain"
        />
      ) : (
        <div className="mx-auto flex aspect-[3/4] w-full max-w-md items-center justify-center rounded-lg border border-dashed border-spidey-mist bg-background p-4 text-center">
          <Button variant="secondary" onClick={start}>
            Usar câmera traseira
          </Button>
        </div>
      )}
      {error && (
        <p role="alert" className="text-sm text-status-error">
          {error}
        </p>
      )}
      {captureError && (
        <p role="alert" className="text-sm text-status-error">
          {captureError}
        </p>
      )}
      <div className="grid gap-2 sm:flex sm:flex-wrap">
        {stream && (
          <Button onClick={handleCapture} loading={capturing}>
            Capturar
          </Button>
        )}
        {stream && (
          <Button variant="secondary" onClick={stop}>
            Cancelar câmera
          </Button>
        )}
        <label className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-lg border border-secondary px-4 py-2 font-semibold text-secondary">
          Enviar arquivo
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={handleFile}
          />
        </label>
      </div>
    </div>
  )
}
