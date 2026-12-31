import { useSearchParams } from 'next/navigation'
import type {
  ControlRoomProblem,
  ControlRoomSource,
} from '../../features/control-room/control-room-source'
import { useMessages } from '../../i18n/client'
import { INK_BUTTON, QUIET_BUTTON } from '../page-header'
import { StudioSurface } from '../studio-surface'

/* Why the Control Room cannot open, and what to do about it. */
export function Blocked({
  problem,
  connectHref,
  onRetry,
}: {
  problem: ControlRoomProblem
  connectHref: ControlRoomSource['connectHref']
  onRetry: () => void
}) {
  const t = useMessages().controlRoom
  // The API adds this when GitHub sent the person back without a usable answer.
  const returned = useSearchParams().get('github')
  const failed = problem === 'connect' && returned === 'failed'
  const help = t.help[problem as keyof typeof t.help]
  return (
    <StudioSurface className="flex flex-col gap-4 p-5 sm:p-6">
      <div className="flex flex-col gap-1">
        <h2 className="text-base font-semibold text-foreground">{t.problems[problem]}</h2>
        {help ? <p className="max-w-2xl text-sm text-muted-foreground">{help.body}</p> : null}
      </div>
      {failed ? (
        <p role="alert" className="text-sm text-danger">
          {t.connectFailed}
        </p>
      ) : null}
      {help && help.steps.length > 0 ? (
        <ol className="flex max-w-2xl list-decimal flex-col gap-2 pl-5 text-sm text-foreground marker:text-muted-foreground">
          {help.steps.map((step) => (
            <li key={step} className="break-words pl-1">
              {step}
            </li>
          ))}
        </ol>
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        {problem === 'connect' ? (
          <a href={connectHref()} className={INK_BUTTON}>
            {t.connect}
          </a>
        ) : (
          <button type="button" onClick={onRetry} className={QUIET_BUTTON}>
            {t.tryAgain}
          </button>
        )}
        {problem === 'no-access' ? (
          <a href={connectHref(true)} className={QUIET_BUTTON}>
            {t.switchAccount}
          </a>
        ) : null}
      </div>
    </StudioSurface>
  )
}
