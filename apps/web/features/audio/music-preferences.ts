import { clampVolume, DEFAULT_VOLUME } from './music-volume'

const ENABLED_KEY = 'luva-ambient'
const VOLUME_KEY = 'luva-ambient-volume'

function read(key: string): string | null {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

function write(key: string, value: string): void {
  try {
    localStorage.setItem(key, value)
  } catch {}
}

export function readMusicPreferences(): { enabled: boolean; volume: number } {
  const volume = read(VOLUME_KEY)
  return {
    enabled: read(ENABLED_KEY) !== 'off',
    volume: volume === null ? DEFAULT_VOLUME : clampVolume(Number.parseInt(volume, 10)),
  }
}

export const saveMusicEnabled = (on: boolean) => write(ENABLED_KEY, on ? 'on' : 'off')
export const saveMusicVolume = (volume: number) => write(VOLUME_KEY, String(volume))

/**
 * Runs once the page has loaded and gone quiet, so the song never competes with
 * the page itself. Skipped on data saver and very slow connections.
 * @returns Cancels the pending run.
 */
export function whenPageIsQuiet(run: () => void): () => void {
  const link = (navigator as { connection?: { saveData?: boolean; effectiveType?: string } })
    .connection
  if (link?.saveData || link?.effectiveType?.includes('2g')) return () => {}
  let timer: ReturnType<typeof setTimeout> | undefined
  const schedule = () => {
    timer = setTimeout(run, 800)
  }
  if (document.readyState === 'complete') schedule()
  else window.addEventListener('load', schedule, { once: true })
  return () => {
    clearTimeout(timer)
    window.removeEventListener('load', schedule)
  }
}
