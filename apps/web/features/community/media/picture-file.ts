/** Makes a picked photo small enough to send. Drawing it again also drops what the camera
 *  wrote into it, such as the place it was taken. */
import { COMMUNITY_MEDIA_LIMITS } from '@marketplace/shared'

export const PICTURE_ACCEPT = 'image/png,image/jpeg,image/webp,image/gif,image/avif'

/** Enough for a large screen; a phone photo is four times this. */
const SENT_SIDE = 1920
const QUALITIES = [0.86, 0.7, 0.5]

export interface ReadyPicture {
  blob: Blob
  width: number
  height: number
}

/** Fits the picture in a square of `side` and keeps its shape. Never makes it larger. */
export function fitWithin(
  size: { width: number; height: number },
  side: number,
): { width: number; height: number } {
  const scale = Math.min(1, side / Math.max(size.width, size.height))
  return {
    width: Math.max(1, Math.round(size.width * scale)),
    height: Math.max(1, Math.round(size.height * scale)),
  }
}

/** Throws when the browser cannot read the file as a picture. */
export async function preparePicture(file: Blob, side = SENT_SIDE): Promise<ReadyPicture> {
  const bitmap = await createImageBitmap(file)
  const { width, height } = fitWithin(bitmap, side)
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('no-canvas')
  context.imageSmoothingQuality = 'high'
  context.drawImage(bitmap, 0, 0, width, height)
  bitmap.close()
  for (const quality of QUALITIES) {
    /* Safari cannot write WebP and hands back a PNG, which is too heavy for a photo */
    const webp = await encode(canvas, 'image/webp', quality)
    const blob = webp?.type === 'image/webp' ? webp : await encode(canvas, 'image/jpeg', quality)
    if (blob && blob.size <= COMMUNITY_MEDIA_LIMITS.maxBytes) return { blob, width, height }
  }
  throw new Error('too-large')
}

function encode(canvas: HTMLCanvasElement, type: string, quality: number): Promise<Blob | null> {
  return new Promise((resolve) => canvas.toBlob(resolve, type, quality))
}

export function asDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(String(reader.result))
    reader.onerror = () => reject(new Error('unreadable'))
    reader.readAsDataURL(blob)
  })
}
