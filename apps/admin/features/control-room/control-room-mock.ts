/** Sample data: one target with changes waiting, one up to date, and a release that
 * walks through approval, its steps and success when it is started. */
import type {
  ControlRoomCommit,
  ControlRoomResponse,
  ControlRoomRun,
  ControlRoomTarget,
  PipelineState,
  StartReleaseRequest,
} from '@marketplace/shared'
import type { ControlRoomSource } from './control-room-source'

const DELAY_MS = 320
const APPROVAL_MS = 8_000
const STEP_MS = 4_000
const REPOSITORY_URL = 'https://github.com/longvan-startup/component-marketplace'
const RUN_URL = `${REPOSITORY_URL}/actions`
const STEPS = [
  'Verify commit and staged build',
  'Apply database migrations',
  'Promote deployment',
  'Check production health',
]
const sha = (seed: string) => seed.repeat(40).slice(0, 40)
const LIVE = sha('9e1d744')
const NEXT = sha('f973a02')

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()
const commit = (id: string, title: string, author: string, minutes: number): ControlRoomCommit => ({
  sha: id,
  title,
  author,
  committedAt: ago(minutes),
})

function pendingCommits(): ControlRoomCommit[] {
  return [
    commit(NEXT, 'fix(registry,web): polish 4 components', 'Long', 42),
    commit(sha('00efbc9'), 'feat(api): count installers once a month', 'Long', 180),
    commit(sha('3af4bfb'), 'feat(registry): move eight Pro components', 'Long', 260),
    commit(sha('ac844e1'), 'fix(web): keep the FAQ back link', 'NavGund', 1_500),
  ]
}

/** The release run as it looks `elapsed` ms after it was asked for. */
function runAt(elapsed: number, startedAt: number): ControlRoomRun {
  const done = Math.floor((elapsed - APPROVAL_MS) / STEP_MS)
  let state: PipelineState = 'running'
  if (elapsed < APPROVAL_MS) state = 'waiting'
  else if (done >= STEPS.length) state = 'success'
  const stepState = (index: number): PipelineState => {
    if (index < done) return 'success'
    return index === done ? 'running' : 'queued'
  }
  return {
    id: 501,
    sha: NEXT,
    state,
    url: RUN_URL,
    startedAt: new Date(startedAt).toISOString(),
    steps:
      state === 'waiting' ? [] : STEPS.map((name, index) => ({ name, state: stepState(index) })),
  }
}

export function createMockControlRoomSource(): ControlRoomSource {
  const startedAt = new Map<string, number>()
  const pause = () => new Promise((resolve) => setTimeout(resolve, DELAY_MS))

  function services(): ControlRoomTarget {
    const asked = startedAt.get('vercel-services')
    const run = asked === undefined ? null : runAt(Date.now() - asked, asked)
    const released = run?.state === 'success'
    return {
      target: 'vercel-services',
      live: {
        sha: released ? NEXT : LIVE,
        releasedAt: released ? ago(0) : ago(2_900),
        url: RUN_URL,
      },
      candidate: { sha: NEXT, canPreview: !released },
      pending: released
        ? { commits: [], total: 0, migrations: [] }
        : { commits: pendingCommits(), total: 4, migrations: ['0025_install_counts.sql'] },
      run,
      retryRunId: null,
      action: released ? 'up-to-date' : run ? 'in-progress' : 'release',
    }
  }

  return {
    read: async (): Promise<ControlRoomResponse> => {
      await pause()
      const [newest] = pendingCommits()
      return {
        repositoryUrl: REPOSITORY_URL,
        main: newest ? { ...newest, ci: 'success', build: 'success', url: RUN_URL } : null,
        targets: [
          services(),
          {
            target: 'vercel-admin',
            live: { sha: NEXT, releasedAt: ago(30), url: RUN_URL },
            candidate: { sha: NEXT, canPreview: false },
            pending: { commits: [], total: 0, migrations: [] },
            run: null,
            retryRunId: null,
            action: 'up-to-date',
          },
        ],
        checkedAt: new Date().toISOString(),
      }
    },
    start: async ({ target }: StartReleaseRequest) => {
      await pause()
      startedAt.set(target, Date.now())
    },
    previewHref: () => '/',
  }
}
