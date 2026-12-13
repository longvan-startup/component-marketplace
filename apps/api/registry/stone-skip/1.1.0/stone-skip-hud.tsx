import type { StoneSkipLabels } from './stone-skip-config'

/** Skip counter, best score and, while aiming, the power bar. */
export function StoneSkipHud({
  labels,
  skips,
  best,
  live,
  tension,
}: {
  labels: StoneSkipLabels
  skips: number
  best: number
  live: boolean
  /** pull strength 0 to 1 while aiming, otherwise null */
  tension: number | null
}) {
  return (
    <>
      <dl className="luva-stone-skip__hud">
        <div>
          <dt>{labels.skips}</dt>
          <dd data-live={live}>{skips}</dd>
        </div>
        <div>
          <dt>{labels.best}</dt>
          <dd>{best}</dd>
        </div>
      </dl>
      {tension === null ? null : (
        <div className="luva-stone-skip__power" aria-hidden="true">
          <span>{labels.power}</span>
          <i style={{ transform: `scaleX(${Math.min(1, tension)})` }} />
        </div>
      )}
    </>
  )
}
