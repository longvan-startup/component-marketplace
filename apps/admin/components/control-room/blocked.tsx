import { useMarketplaceUrl } from '../../features/config/marketplace-url'
import type { ControlRoomProblem } from '../../features/control-room/control-room-source'
import { useMessages } from '../../i18n/client'
import { QUIET_BUTTON } from '../page-header'
import { StudioSurface } from '../studio-surface'

/* Why the Control Room cannot open, and what to do about it. */
export function Blocked({
  problem,
  onRetry,
}: {
  problem: ControlRoomProblem
  onRetry: () => void
}) {
  const t = useMessages().controlRoom
  const marketplaceUrl = useMarketplaceUrl()
  const help = t.help[problem as keyof typeof t.help]
  return (
    <StudioSurface className="flex flex-col gap-4 p-5 sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-base font-semibold text-foreground">{t.problems[problem]}</h2>
        {help ? <p className="max-w-2xl text-sm text-muted-foreground">{help.body}</p> : null}
      </div>
      {help ? (
        <ol className="flex max-w-2xl list-decimal flex-col gap-2 pl-5 text-sm text-foreground marker:text-muted-foreground">
          {help.steps.map((step) => (
            <li key={step} className="break-words pl-1">
              {step}
            </li>
          ))}
        </ol>
      ) : null}
      <div className="flex flex-wrap gap-3">
        {problem === 'github-account' ? (
          <a href={marketplaceUrl} target="_blank" rel="noreferrer" className={QUIET_BUTTON}>
            {t.openMarketplace}
          </a>
        ) : null}
        <button type="button" onClick={onRetry} className={QUIET_BUTTON}>
          {t.tryAgain}
        </button>
      </div>
    </StudioSurface>
  )
}
