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
import { createMockActions } from './actions-mock'
import { ControlRoomError, type ControlRoomSource } from './control-room-source'

const DELAY_MS = 320
const RUN_ID = 501
const DEPLOYMENT_ID = 'dpl_SampleDataNotARealBuild'
const STEP_MS = 4_000
const REPOSITORY_URL = 'https://github.com/longvan-startup/component-marketplace'
const RUN_URL = `${REPOSITORY_URL}/actions`
const STEPS = [
  'Verify commit and staged build',
  'Apply database migrations',
  'Promote deployment',
  'Check production health',
]
// Real commits of the repository, so the links to GitHub open.
const LIVE = '9e1d744b1d36ad037372b402321695ce72ce4de4'
const NEXT = '8a78971646edeb402c2e19bce561b4fe62493e44'

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000).toISOString()
const commit = (id: string, title: string, author: string, minutes: number): ControlRoomCommit => ({
  sha: id,
  title,
  author,
  committedAt: ago(minutes),
})

function pendingCommits(): ControlRoomCommit[] {
  return [
    commit(NEXT, 'feat(api): count people who install', 'Long', 42),
    commit(
      'f973a0242247196d5afc622db7a7b83bc5a5cf3a',
      'fix(registry,web): polish 4 components',
      'Long',
      180,
    ),
    commit(
      '3af4bfb3e6af0fdb8ff78369ed5c506f4ecea9e9',
      'feat(registry): move eight Pro components to luva-pro',
      'Long',
      260,
    ),
    commit(
      '986b15f7eb169ac5051ee2d1e096f59be4df3397',
      'feat(web,api): add the Luva Pro License for new Pro releases',
      'Long',
      1_500,
    ),
  ]
}

/** The release run as it looks `elapsed` ms after its approval, null while it waits. */
function runAt(elapsed: number | null, startedAt: number): ControlRoomRun {
  const done = Math.floor((elapsed ?? 0) / STEP_MS)
  let state: PipelineState = 'running'
  if (elapsed === null) state = 'waiting'
  else if (done >= STEPS.length) state = 'success'
  const stepState = (index: number): PipelineState => {
    if (index < done) return 'success'
    return index === done ? 'running' : 'queued'
  }
  return {
    id: RUN_ID,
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
  const approvedAt = new Map<number, number>()
  let connected = true
  const pause = () => new Promise((resolve) => setTimeout(resolve, DELAY_MS))

  function services(): ControlRoomTarget {
    const asked = startedAt.get('vercel-services')
    const approved = approvedAt.get(RUN_ID)
    const elapsed = approved === undefined ? null : Date.now() - approved
    const run = asked === undefined ? null : runAt(elapsed, asked)
    const released = run?.state === 'success'
    return {
      target: 'vercel-services',
      live: {
        sha: released ? NEXT : LIVE,
        releasedAt: released ? ago(0) : ago(2_900),
        url: RUN_URL,
      },
      candidate: { sha: NEXT, deploymentId: DEPLOYMENT_ID, canPreview: !released },
      pending: released
        ? { commits: [], total: 0, migrations: [] }
        : { commits: pendingCommits(), total: 4, migrations: ['0025_install_counts.sql'] },
      run,
      retryRunId: null,
      action: released ? 'up-to-date' : run ? 'in-progress' : 'release',
    }
  }

  return {
    ...createMockActions(pause, approvedAt),
    read: async (): Promise<ControlRoomResponse> => {
      await pause()
      if (!connected) throw new ControlRoomError('connect')
      const [newest] = pendingCommits()
      return {
        repositoryUrl: REPOSITORY_URL,
        main: newest ? { ...newest, ci: 'success', build: 'success', url: RUN_URL } : null,
        targets: [
          services(),
          {
            target: 'vercel-admin',
            live: { sha: NEXT, releasedAt: ago(30), url: RUN_URL },
            candidate: { sha: NEXT, deploymentId: DEPLOYMENT_ID, canPreview: false },
            pending: { commits: [], total: 0, migrations: [] },
            run: null,
            retryRunId: null,
            action: 'up-to-date',
          },
        ],
        viewer: { login: 'DaoDungVan' },
        checkedAt: new Date().toISOString(),
      }
    },
    start: async ({ target }: StartReleaseRequest) => {
      await pause()
      startedAt.set(target, Date.now())
    },
    // Reloading the page starts the sample data again, connected.
    connectHref: () => '',
    disconnect: async () => {
      await pause()
      connected = false
    },
    previewHref: () => '/',
  }
}
