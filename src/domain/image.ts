/** Client-side avatar validation and compression. */

export type ImageValidationCode =
  | 'invalid-type'
  | 'too-large'
  | 'unreadable'
  | 'unsupported'

export class ImageValidationError extends Error {
  code: ImageValidationCode

  constructor(code: ImageValidationCode, message: string) {
    super(message)
    this.name = 'ImageValidationError'
    this.code = code
  }
}

export interface ImageFileLike {
  type: string
  size: number
}

export interface ImageCompressionOptions {
  maxDimension?: number
  quality?: number
  maxDataUrlLength?: number
  mimeType?: 'image/jpeg' | 'image/webp'
}

export const MAX_IMAGE_BYTES = 8 * 1024 * 1024
export const AVATAR_MAX_DIMENSION = 320
export const AVATAR_MAX_DATA_URL_LENGTH = 420_000
export const ALLOWED_IMAGE_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
] as const

export function validateImageFile(file: ImageFileLike): ImageValidationCode | null {
  if (!(ALLOWED_IMAGE_TYPES as readonly string[]).includes(file.type)) {
    return 'invalid-type'
  }
  if (file.size > MAX_IMAGE_BYTES) return 'too-large'
  return null
}

export interface Dimensions {
  width: number
  height: number
}

export function fitWithin(
  width: number,
  height: number,
  maxDimension = AVATAR_MAX_DIMENSION,
): Dimensions {
  if (width <= 0 || height <= 0) {
    return { width: maxDimension, height: maxDimension }
  }

  const scale = Math.min(1, maxDimension / Math.max(width, height))
  return {
    width: Math.max(1, Math.round(width * scale)),
    height: Math.max(1, Math.round(height * scale)),
  }
}

export function estimateDataUrlBytes(dataUrl: string): number {
  const comma = dataUrl.indexOf(',')
  if (comma < 0) return 0
  const base64 = dataUrl.slice(comma + 1)
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0
  return Math.max(0, Math.floor((base64.length * 3) / 4) - padding)
}

function readAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result ?? ''))
    reader.onerror = () =>
      reject(new ImageValidationError('unreadable', 'Image could not be read'))
    reader.readAsDataURL(file)
  })
}

function loadImage(source: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image()
    image.onload = () => resolve(image)
    image.onerror = () =>
      reject(new ImageValidationError('unreadable', 'Image could not be decoded'))
    image.src = source
  })
}

/**
 * Compresses a profile picture to a small JPEG data URL. The file is resized to
 * fit within `maxDimension` and quality is reduced until it meets the byte cap.
 */
export async function compressImageFile(
  file: File,
  options: ImageCompressionOptions = {},
): Promise<string> {
  const validation = validateImageFile(file)
  if (validation) {
    throw new ImageValidationError(
      validation,
      validation === 'too-large' ? 'Image is too large' : 'Unsupported image',
    )
  }

  const source = await readAsDataUrl(file)
  const image = await loadImage(source)
  const maxDimension = options.maxDimension ?? AVATAR_MAX_DIMENSION
  const maxLength = options.maxDataUrlLength ?? AVATAR_MAX_DATA_URL_LENGTH
  const mimeType = options.mimeType ?? 'image/jpeg'
  const dimensions = fitWithin(image.naturalWidth, image.naturalHeight, maxDimension)

  if (typeof document === 'undefined') return source

  const canvas = document.createElement('canvas')
  canvas.width = dimensions.width
  canvas.height = dimensions.height
  const context = canvas.getContext('2d')
  if (!context) {
    throw new ImageValidationError('unsupported', 'Canvas is unavailable')
  }

  context.drawImage(image, 0, 0, dimensions.width, dimensions.height)

  let quality = options.quality ?? 0.82
  let result = canvas.toDataURL(mimeType, quality)

  while (result.length > maxLength && quality > 0.34) {
    quality = Math.max(0.34, quality - 0.12)
    result = canvas.toDataURL(mimeType, quality)
  }

  if (result.length > maxLength) {
    const smaller = fitWithin(dimensions.width, dimensions.height, 160)
    canvas.width = smaller.width
    canvas.height = smaller.height
    context.drawImage(image, 0, 0, smaller.width, smaller.height)
    result = canvas.toDataURL(mimeType, 0.62)
  }

  return result
}
