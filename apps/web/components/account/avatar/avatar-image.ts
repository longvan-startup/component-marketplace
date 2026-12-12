import { type CropState, type ImageSize, sourceSquare } from './crop/crop-math'

/** Largest photo the picker accepts. */
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024
/** Side of the saved square photo, in pixels. */
export const AVATAR_SIZE = 512

const PHOTO_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']
export const PHOTO_ACCEPT = PHOTO_TYPES.join(',')

export type PhotoProblem = 'not-image' | 'too-large' | 'unreadable'

/** Why a picked or dropped file cannot be used, or null when it can. */
export function photoProblem(file: { type: string; size: number }): PhotoProblem | null {
  if (!PHOTO_TYPES.includes(file.type)) return 'not-image'
  if (file.size > MAX_PHOTO_BYTES) return 'too-large'
  return null
}

export type LoadedPhoto = { url: string; size: ImageSize; element: HTMLImageElement }

/** Decodes the file in the browser. The caller revokes `url` when done. */
export async function loadPhoto(file: Blob): Promise<LoadedPhoto> {
  const url = URL.createObjectURL(file)
  const element = new Image()
  element.src = url
  try {
    await element.decode()
  } catch {
    URL.revokeObjectURL(url)
    throw new Error('unreadable')
  }
  return { url, element, size: { width: element.naturalWidth, height: element.naturalHeight } }
}

/** Draws what the circle shows into a square WebP. */
export function exportAvatar(photo: LoadedPhoto, crop: CropState, diameter: number): Promise<Blob> {
  const canvas = document.createElement('canvas')
  canvas.width = AVATAR_SIZE
  canvas.height = AVATAR_SIZE
  const context = canvas.getContext('2d')
  if (!context) return Promise.reject(new Error('no-canvas'))
  context.imageSmoothingQuality = 'high'
  const square = sourceSquare(crop, photo.size, diameter)
  context.drawImage(
    photo.element,
    square.x,
    square.y,
    square.size,
    square.size,
    0,
    0,
    AVATAR_SIZE,
    AVATAR_SIZE,
  )
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => (blob ? resolve(blob) : reject(new Error('no-blob'))),
      'image/webp',
      0.9,
    )
  })
}
