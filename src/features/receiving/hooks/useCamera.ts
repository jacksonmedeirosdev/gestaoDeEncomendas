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
    } catch {
      setError('Permissão da câmera negada. Você pode enviar uma foto.')
    }
  }, [])

  const stop = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => track.stop())
    streamRef.current = null
    setStream(null)
  }, [])

  const capture = useCallback(async (
    video: HTMLVideoElement,
  ): Promise<PreprocessedImage> => {
    const canvas = document.createElement('canvas')
    canvas.width = video.videoWidth
    canvas.height = video.videoHeight
    const context = canvas.getContext('2d')
    if (!context) throw new Error('Não foi possível capturar a imagem')
    context.drawImage(video, 0, 0, canvas.width, canvas.height)
    const blob = await new Promise<Blob>((resolve, reject) => {
      canvas.toBlob(
        (value) => (value ? resolve(value) : reject(new Error('Falha ao capturar'))),
        'image/jpeg',
        0.92,
      )
    })
    return imagePreprocess(blob)
  }, [])

  const preprocessFile = useCallback(async (file: File): Promise<PreprocessedImage> => {
    return imagePreprocess(file)
  }, [])

  return { stream, error, start, stop, capture, preprocessFile }
}
