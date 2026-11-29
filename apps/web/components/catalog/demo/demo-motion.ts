/* The bench grows from the card and returns to it, keeping its source visible. */
export const OPEN_S = 0.56
export const CLOSE_S = 0.4
export const EASE = 'power2.inOut'
export const OPEN_FALLBACK_MS = 710

export function originOffset(origin: DOMRect, target: DOMRect) {
  return {
    x: origin.left + origin.width / 2 - (target.left + target.width / 2),
    y: origin.top + origin.height / 2 - (target.top + target.height / 2),
    scale: origin.width / target.width,
  }
}
