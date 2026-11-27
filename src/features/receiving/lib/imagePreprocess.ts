import { AppError } from '../../../errors/AppError'

export interface PreprocessedImage {
  dataUrl: string
  thumbnailUrl: string
  width: number
  height: number
}

export async function imagePreprocess(
  file: Blob,
  maxWidth = 1600,
): Promise<PreprocessedImage> {
  if (!(file instanceof Blob) || file.size === 0) {
    throw new AppError('INVALID_IMAGE', 'Arquivo vazio ou formato inválido')
  }

  if (typeof createImageBitmap === 'undefined' || typeof document === 'undefined') {
    throw new AppError('INVALID_IMAGE', 'Pré-processamento indisponível neste ambiente')
  }

  const bitmap = await createImageBitmap(file)
  if (!bitmap.width || !bitmap.height) {
    bitmap.close()
    throw new AppError('INVALID_IMAGE', 'Dimensões da imagem inválidas')
  }

  const scale = Math.min(1, maxWidth / bitmap.width)
  const width = Math.max(1, Math.round(bitmap.width * scale))
  const height = Math.max(1, Math.round(bitmap.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height

  const context = canvas.getContext('2d', { willReadFrequently: true })
  if (!context) {
    bitmap.close()
    throw new AppError('INVALID_IMAGE', 'Não foi possível processar a imagem')
  }

  context.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  const imageData = context.getImageData(0, 0, width, height)
  for (let index = 0; index < imageData.data.length; index += 4) {
    const luminance =
      0.299 * imageData.data[index] +
      0.587 * imageData.data[index + 1] +
      0.114 * imageData.data[index + 2]
    const contrast = Math.max(0, Math.min(255, (luminance - 128) * 1.25 + 128))
    imageData.data[index] = contrast
    imageData.data[index + 1] = contrast
    imageData.data[index + 2] = contrast
  }
  context.putImageData(imageData, 0, 0)

  const dataUrl = canvas.toDataURL('image/jpeg', 0.82)
  const thumbnail = document.createElement('canvas')
  const thumbnailScale = Math.min(1, 320 / width)
  thumbnail.width = Math.max(1, Math.round(width * thumbnailScale))
  thumbnail.height = Math.max(1, Math.round(height * thumbnailScale))
  const thumbnailContext = thumbnail.getContext('2d')
  if (!thumbnailContext) {
    throw new AppError('INVALID_IMAGE', 'Não foi possível gerar a miniatura')
  }
  thumbnailContext.drawImage(canvas, 0, 0, thumbnail.width, thumbnail.height)

  return {
    dataUrl,
    thumbnailUrl: thumbnail.toDataURL('image/jpeg', 0.72),
    width,
    height,
  }
}
