/** Rules for the photo a user picks as their avatar. Same limits as the web. */
export const MAX_PHOTO_BYTES = 10 * 1024 * 1024
const PHOTO_TYPES = ['image/png', 'image/jpeg', 'image/webp', 'image/gif']

export interface PickedPhoto {
  uri: string
  width: number
  height: number
  type: string | undefined
  bytes: number | undefined
}

/** Why a picked photo cannot be used, or null when it can. */
export function photoProblem(photo: PickedPhoto): 'not-image' | 'too-large' | 'unreadable' | null {
  if (photo.type && !PHOTO_TYPES.includes(photo.type)) return 'not-image'
  if (photo.bytes !== undefined && photo.bytes > MAX_PHOTO_BYTES) return 'too-large'
  return photo.width > 0 && photo.height > 0 ? null : 'unreadable'
}
