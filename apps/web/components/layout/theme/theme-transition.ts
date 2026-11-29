/**
 * Switches the theme with a block cascade. The View Transitions API holds a
 * picture of the old theme while the new one is clipped to the growing tiles. A
 * canvas inside the new page flashes each tile in a brand violet before it clears.
 * Without that API, or under reduced motion, the theme changes at once.
 */
import { prefersReducedMotion, tweenProgress } from '../../../lib/gsap'
import { applyTheme, type Theme } from '../../../lib/theme'
import { layoutTiles, type Tile, tilePath, tileProgress } from './theme-tiles'

const DURATION_S = 1.15
const TILE_PX = 110
const SHADES = ['--color-violet-300', '--color-violet-500', '--color-violet-800']
const HIDDEN = 'inset(50%)'
/* The canvas reaches the screen a few frames after the clip, so its tiles are
   drawn slightly ahead. Anything past the clip is cut off; falling short would
   leave a dark rim around each tile. */
const CANVAS_LEAD = 0.08

let running = false

function createOverlay(): HTMLCanvasElement {
  const canvas = document.createElement('canvas')
  const ratio = window.devicePixelRatio || 1
  canvas.width = window.innerWidth * ratio
  canvas.height = window.innerHeight * ratio
  canvas.setAttribute('aria-hidden', 'true')
  canvas.style.cssText =
    'position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:2147483647'
  canvas.getContext('2d')?.scale(ratio, ratio)
  return canvas
}

/* One frame: clip the new page to the tiles and tint the ones still growing. */
function paint(canvas: HTMLCanvasElement, tiles: Tile[], colors: string[], progress: number) {
  const context = canvas.getContext('2d')
  context?.clearRect(0, 0, window.innerWidth, window.innerHeight)
  let clip = ''
  for (const tile of tiles) {
    const grown = tileProgress(tile, progress)
    clip += tilePath(tile, grown, TILE_PX)
    const tint = 1 - Math.min(1, Math.max(0, (grown - 0.3) / 0.6))
    const ahead = tilePath(tile, tileProgress(tile, progress + CANVAS_LEAD), TILE_PX)
    if (!context || !ahead || tint <= 0) continue
    context.globalAlpha = tint
    context.fillStyle = colors[tile.shade] ?? ''
    context.fill(new Path2D(ahead))
  }
  document.documentElement.style.setProperty('--theme-clip', clip ? `path('${clip}')` : HIDDEN)
}

export async function switchTheme(next: Theme, origin: { x: number; y: number }): Promise<void> {
  if (running) return
  if (!document.startViewTransition || prefersReducedMotion()) {
    applyTheme(next)
    return
  }
  running = true
  const root = document.documentElement
  const styles = getComputedStyle(root)
  const colors = SHADES.map((token) => styles.getPropertyValue(token).trim())
  const canvas = createOverlay()
  root.dataset.themeSwitch = ''
  root.style.setProperty('--theme-clip', HIDDEN)

  const transition = document.startViewTransition(() => {
    applyTheme(next)
    document.body.append(canvas)
  })
  try {
    await transition.ready
    const tiles = layoutTiles(window.innerWidth, window.innerHeight, origin, TILE_PX)
    await tweenProgress(DURATION_S, (progress) => paint(canvas, tiles, colors, progress))
  } catch {
    // The browser skipped the transition (hidden tab, resize); the theme is applied anyway.
  } finally {
    transition.skipTransition()
    canvas.remove()
    root.style.removeProperty('--theme-clip')
    delete root.dataset.themeSwitch
    running = false
  }
}
