/* Pure geometry for the round avatar cropper. The image is placed by its
   scale (screen px per image px) and the offset of its centre from the centre
   of the crop circle. The image must always cover the circle. */

export type CropState = { scale: number; x: number; y: number }
export type ImageSize = { width: number; height: number }

/** How far past `maxScale / minScale` the slider may zoom in. */
export const MAX_ZOOM = 4

/** The smallest scale at which the image still covers a circle of `diameter`. */
export function coverScale(image: ImageSize, diameter: number): number {
  'worklet'
  return diameter / Math.min(image.width, image.height)
}

/** How far the centre may move on each axis before the circle shows an edge. */
export function offsetLimits(image: ImageSize, diameter: number, scale: number) {
  'worklet'
  return {
    x: Math.max(0, (image.width * scale - diameter) / 2),
    y: Math.max(0, (image.height * scale - diameter) / 2),
  }
}

/* `+ 0` turns -0 into 0, so a pinned axis reads as plain zero. */
function within(value: number, limit: number): number {
  'worklet'
  return Math.min(Math.max(value, -limit), limit) + 0
}

/** The state pulled back inside the allowed zoom and offset. */
export function clampCrop(state: CropState, image: ImageSize, diameter: number): CropState {
  'worklet'
  const min = coverScale(image, diameter)
  const scale = Math.min(Math.max(state.scale, min), min * MAX_ZOOM)
  const limit = offsetLimits(image, diameter, scale)
  return { scale, x: within(state.x, limit.x), y: within(state.y, limit.y) }
}

/** A drag past `limit` moves less and less, like pulling a rubber band. */
export function rubberBand(value: number, limit: number, give = 120): number {
  'worklet'
  if (Math.abs(value) <= limit) return value
  const over = Math.abs(value) - limit
  const eased = (give * over) / (give + over)
  return Math.sign(value) * (limit + eased)
}

/** The offset with each axis rubber-banded past its limit. */
export function stretchCrop(state: CropState, image: ImageSize, diameter: number): CropState {
  'worklet'
  const limit = offsetLimits(image, diameter, state.scale)
  return { ...state, x: rubberBand(state.x, limit.x), y: rubberBand(state.y, limit.y) }
}

/** Zooms to `scale` while the image point under `anchor` (relative to the
    circle centre) stays under it. */
export function zoomAround(state: CropState, scale: number, anchor = { x: 0, y: 0 }): CropState {
  'worklet'
  const ratio = scale / state.scale
  return {
    scale,
    x: anchor.x - (anchor.x - state.x) * ratio,
    y: anchor.y - (anchor.y - state.y) * ratio,
  }
}

/** The square of the source image that the circle shows, in image pixels. */
export function sourceSquare(state: CropState, image: ImageSize, diameter: number) {
  'worklet'
  const size = diameter / state.scale
  return {
    x: image.width / 2 - state.x / state.scale - size / 2,
    y: image.height / 2 - state.y / state.scale - size / 2,
    size,
  }
}

/** 0 at the cover scale, 1 at the deepest zoom; drives the slider. */
export function zoomProgress(scale: number, image: ImageSize, diameter: number): number {
  'worklet'
  const min = coverScale(image, diameter)
  return Math.min(Math.max((scale / min - 1) / (MAX_ZOOM - 1), 0), 1)
}

/** The scale at slider position `progress` (0 to 1). */
export function scaleAt(progress: number, image: ImageSize, diameter: number): number {
  'worklet'
  return coverScale(image, diameter) * (1 + progress * (MAX_ZOOM - 1))
}
