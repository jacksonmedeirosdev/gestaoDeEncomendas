import { useCallback, useRef, useState } from 'react'
import { imagePreprocess, type PreprocessedImage } from '../lib/imagePreprocess'

export function useCamera() {
  const streamRef = useRef<MediaStream | null>(null)
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [error, setError] = useState<string | null>(null)

  const start = useCallback(async () => {
    if (typeof window !== 'undefined' && window.isSecureContext === false) {
      setError('A câmera exige HTTPS ou localhost. Use o envio de arquivo.')
      return
    }
    if (!navigator.mediaDevices?.getUserMedia) {
      setError('Câmera indisponível. Use o envio de arquivo.')
      return
    }
    try {
      const nextStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: 'environment' } },
        audio: false,
      })
      streamRef.current = nextStream
      setStream(nextStream)
      setError(null)
    } catch (cameraError) {
      if (cameraError instanceof DOMException) {
        const messages: Record<string, string> = {
          NotAllowedError:
            'A permissão para usar a câmera foi negada. Habilite-a nas configurações do navegador ou envie uma foto.',
          NotFoundError:
            'Nenhuma câmera foi encontrada neste dispositivo. Envie uma foto da etiqueta.',
          NotReadableError:
            'A câmera está em uso por outro aplicativo ou não pode ser acessada. Feche os outros aplicativos e tente novamente.',
          OverconstrainedError:
            'A câmera traseira solicitada não está disponível. Tente outra câmera ou envie uma foto.',
          SecurityError:
            'O navegador bloqueou o acesso à câmera. Abra o sistema em HTTPS ou localhost e confira as permissões.',
        }
        setError(
          messages[cameraError.name] ??
            `Não foi possível iniciar a câmera (${cameraError.name}). Envie uma foto ou tente novamente.`,
        )
      } else if (cameraError instanceof Error) {
        setError(`Não foi possível iniciar a câmera: ${cameraError.message}`)
      } else {
        setError(
          'Não foi possível iniciar a câmera por um motivo desconhecido. Envie uma foto ou tente novamente.',
        )
      }
    }
  }, [])

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    setStream(null)
  }, [])

  const capture = useCallback(
    async (video: HTMLVideoElement): Promise<PreprocessedImage> => {
      const canvas = document.createElement('canvas')
      canvas.width = video.videoWidth
      canvas.height = video.videoHeight
      const context = canvas.getContext('2d')
      if (!context) throw new Error('Não foi possível capturar a imagem')
      context.drawImage(video, 0, 0, canvas.width, canvas.height)
      const blob = await new Promise<Blob>((resolve, reject) => {
        canvas.toBlob(
          (value) =>
            value ? resolve(value) : reject(new Error('Falha ao capturar')),
          'image/jpeg',
          0.92,
        )
      })
      return imagePreprocess(blob)
    },
    [],
  )

  const preprocessFile = useCallback(
    async (file: File): Promise<PreprocessedImage> => {
      return imagePreprocess(file)
    },
    [],
  )

  return { stream, error, start, stop, capture, preprocessFile }
}
