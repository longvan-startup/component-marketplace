/** Cuts what the circle shows out of the photo: a square WebP, the same size as on the web. */
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator'

import type { PickedPhoto } from '../../../../data/account/photo'
import { type CropState, sourceSquare } from './crop-math'
import { CROP_DIAMETER } from './crop-overlay'

const AVATAR_SIZE = 512

export async function exportAvatar(photo: PickedPhoto, crop: CropState): Promise<Uint8Array> {
  /* the size the picker reports can differ from the decoded photo */
  const decoded = await ImageManipulator.manipulate(photo.uri).renderAsync()
  const ratio = decoded.width / photo.width
  const square = sourceSquare(crop, photo, CROP_DIAMETER)
  const side = Math.floor(Math.min(square.size * ratio, decoded.width, decoded.height))
  const inside = (at: number, length: number) =>
    Math.round(Math.min(Math.max(at * ratio, 0), length - side))

  const cut = await ImageManipulator.manipulate(decoded)
    .crop({
      originX: inside(square.x, decoded.width),
      originY: inside(square.y, decoded.height),
      width: side,
      height: side,
    })
    .resize({ width: AVATAR_SIZE, height: AVATAR_SIZE })
    .renderAsync()
  const saved = await cut.saveAsync({ format: SaveFormat.WEBP, compress: 0.9, base64: true })
  if (!saved.base64) throw new Error('The photo could not be exported')
  return Uint8Array.from(atob(saved.base64.replace(/\s/g, '')), (char) => char.charCodeAt(0))
}
