import type { ControlRoomResponse, ControlRoomRun, PipelineState } from '@marketplace/shared'

/** How long a sent request may wait for GitHub to list its run. */
export const REQUEST_SHOWN_MS = 90_000

export function isActive(state: PipelineState): boolean {
  return state === 'queued' || state === 'waiting' || state === 'running'
}

/** True while something will change by itself, so the page should look again. */
export function isMoving({ main, targets }: ControlRoomResponse): boolean {
  if (main && (isActive(main.ci) || isActive(main.build))) return true
  return targets.some(({ run }) => run !== null && isActive(run.state))
}

export const shortSha = (sha: string) => sha.slice(0, 7)

/** Where a run is: how many steps are done and the one that runs or failed. */
export function runProgress({ steps }: ControlRoomRun) {
  const failed = steps.findIndex(({ state }) => state === 'failure')
  const at = failed === -1 ? steps.findIndex(({ state }) => isActive(state)) : failed
  return {
    done: at === -1 ? steps.length : at,
    total: steps.length,
    current: steps[at]?.name ?? null,
  }
}

const KINDS: Record<string, 'feature' | 'fix'> = { feat: 'feature', fix: 'fix' }

/** "fix(web): keep the link (#12)" reads as a fix: "Keep the link". */
export function describeChange(title: string) {
  const match = /^(\w+)(?:\([^)]*\))?!?:\s*(.+)$/.exec(title)
  const text = (match?.[2] ?? title).replace(/\s*\(#\d+\)$/, '')
  return {
    kind: KINDS[match?.[1] ?? ''] ?? ('other' as const),
    text: text.charAt(0).toUpperCase() + text.slice(1),
  }
}

const UNITS = [
  ['day', 86_400],
  ['hour', 3_600],
  ['minute', 60],
] as const

/** "3 hours ago" in the language shown; under a minute it is `justNow`. */
export function timeAgo(iso: string, locale: string, justNow: string, now = Date.now()): string {
  const seconds = Math.max(0, Math.round((now - Date.parse(iso)) / 1000))
  const format = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' })
  for (const [unit, size] of UNITS) {
    // Vietnamese writes "Hôm qua" with a capital, but it always follows other words here.
    if (seconds >= size) return format.format(-Math.floor(seconds / size), unit).toLowerCase()
  }
  return justNow
}
