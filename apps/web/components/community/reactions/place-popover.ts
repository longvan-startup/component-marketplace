/** Puts an open popover above its button, or under it when there is no room, and keeps it
 *  inside the window. */
const EDGE = 8

export function placePopover(panel: HTMLElement, anchor: HTMLElement): void {
  const box = anchor.getBoundingClientRect()
  const { offsetWidth, offsetHeight } = panel
  const above = box.top - offsetHeight - EDGE
  const below = Math.min(box.bottom + EDGE, window.innerHeight - offsetHeight - EDGE)
  const left = Math.min(box.left - EDGE, window.innerWidth - offsetWidth - EDGE)
  panel.style.inset = 'auto'
  panel.style.left = `${Math.max(EDGE, left)}px`
  panel.style.top = `${Math.max(EDGE, above >= EDGE ? above : below)}px`
}
