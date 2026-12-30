/** Label contract and crisp production defaults for HoldToConfirm. */

export interface HoldToConfirmLabels {
  stageLabel: string
  heading?: string
  soundOn?: string
  soundOff?: string
  tabDelete: string
  tabDeploy: string
  tabTransfer: string
  delTitle: string
  delDesc: string
  delIdle: string
  delDone: string
  depTitle: string
  depDesc: string
  depIdle: string
  depDone: string
  payTitle: string
  payDesc: string
  payIdle: string
  payDone: string
  holding: string
  holdCue: string
  confirming?: string
  confirmingCue?: string
  lockedCue: string
  statusReady: string
  statusEarly: string
  statusConfirming?: string
  statusConfirmed: string
  statusError?: string
  reset: string
  hint?: string
}

export const DEFAULT_HOLD_LABELS: HoldToConfirmLabels = {
  stageLabel: 'Hold to confirm action',
  tabDelete: 'Delete',
  tabDeploy: 'Deploy',
  tabTransfer: 'Payout',
  delTitle: 'Delete workspace',
  delDesc: 'Permanently removes published builds, environment variables, and active API keys.',
  delIdle: 'Hold to delete workspace',
  delDone: 'Workspace deleted',
  depTitle: 'Promote release to production',
  depDesc: 'Routes live traffic to verified build v2.8 immediately after confirmation.',
  depIdle: 'Hold to deploy v2.8',
  depDone: 'Deployed to production',
  payTitle: 'Authorize $1,250.00 payout',
  payDesc: 'Submits an immediate transfer to the verified vendor bank account.',
  payIdle: 'Hold to authorize payout',
  payDone: 'Payout authorized',
  holding: 'Keep holding...',
  holdCue: 'Hold',
  confirming: 'Confirming...',
  confirmingCue: '',
  lockedCue: 'Confirmed',
  statusReady: 'Hold button or Space to confirm.',
  statusEarly: 'Released early. Hold until the ring completes.',
  statusConfirming: 'Confirming action...',
  statusConfirmed: 'Confirmed.',
  statusError: 'Confirmation failed. Hold to try again.',
  reset: 'Reset',
}

export interface HoldViewInput {
  scenario: 'delete' | 'deploy' | 'transfer'
  labels?: Partial<HoldToConfirmLabels>
  m: HoldToConfirmLabels
  title?: string
  description?: string
  hideScenarios: boolean
  label?: string
  locked: boolean
  confirming: boolean
  error: boolean
  earlyRelease: boolean
}

export type HoldViewStatus = 'ready' | 'early' | 'confirming' | 'confirmed' | 'error'

/** Resolves visible card copy, scenario tab visibility, and status state. */
export function resolveHoldView(input: HoldViewInput): {
  showTabs: boolean
  displayTitle: string
  displayDesc: string | undefined
  idleLabel: string
  doneLabel: string
  statusState: HoldViewStatus
  statusText: string
} {
  const { scenario, labels, m, title, description, hideScenarios, label } = input
  const copy =
    scenario === 'delete'
      ? { title: m.delTitle, desc: m.delDesc, idle: m.delIdle, done: m.delDone }
      : scenario === 'deploy'
        ? { title: m.depTitle, desc: m.depDesc, idle: m.depIdle, done: m.depDone }
        : { title: m.payTitle, desc: m.payDesc, idle: m.payIdle, done: m.payDone }

  const showTabs = !hideScenarios && title === undefined && label === undefined
  const isCustomTitle = title !== undefined
  const displayTitle = title ?? copy.title
  const displayDesc =
    description !== undefined
      ? description
      : isCustomTitle && !labels?.delDesc
        ? undefined
        : copy.desc
  const idleLabel = label ?? (isCustomTitle && !labels?.delIdle ? m.holdCue : copy.idle)
  const doneLabel =
    isCustomTitle || (label !== undefined && !labels?.delDone)
      ? (labels?.delDone ?? m.lockedCue)
      : copy.done

  const statusState: HoldViewStatus = input.locked
    ? 'confirmed'
    : input.confirming
      ? 'confirming'
      : input.error
        ? 'error'
        : input.earlyRelease
          ? 'early'
          : 'ready'

  const statusText = input.locked
    ? m.statusConfirmed
    : input.confirming
      ? (m.statusConfirming ?? 'Confirming action...')
      : input.error
        ? (m.statusError ?? 'Confirmation failed. Hold to try again.')
        : input.earlyRelease
          ? m.statusEarly
          : m.statusReady

  return { showTabs, displayTitle, displayDesc, idleLabel, doneLabel, statusState, statusText }
}
