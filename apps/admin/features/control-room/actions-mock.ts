/** Sample GitHub Actions runs. A failed one can run again, a waiting one can be approved. */
import type { ControlRoomAction, ControlRoomJobs, PipelineState } from '@marketplace/shared'
import type { ControlRoomSource } from './control-room-source'

const RUNS_URL = 'https://github.com/longvan-startup/component-marketplace/actions'
const RERUN_MS = 9_000
const STEPS = ['Install dependencies', 'Lint', 'Typecheck', 'Test', 'Build']
const FAILED_AT = 3

type Sample = Pick<ControlRoomAction, 'id' | 'kind' | 'state' | 'title'> & {
  minutes: number
  author: string
  branch?: string
  release?: ControlRoomAction['release']
}

const SAMPLES: Sample[] = [
  {
    id: 901,
    kind: 'database',
    state: 'waiting',
    title: 'feat(api): count people who install',
    minutes: 42,
    author: 'NguyenTuMinhLong',
  },
  {
    id: 902,
    kind: 'check',
    state: 'running',
    title: 'fix(web): fill whole rows in the component catalog',
    minutes: 4,
    author: 'DaoDungVan',
    branch: 'fix/van-catalog-full-rows',
  },
  {
    id: 903,
    kind: 'check',
    state: 'failure',
    title: 'fix(web): keep Community chat working',
    minutes: 12,
    author: 'DaoDungVan',
    branch: 'fix/van-community-live',
  },
  {
    id: 904,
    kind: 'build',
    state: 'success',
    title: 'feat(api): count people who install',
    minutes: 38,
    author: 'NguyenTuMinhLong',
  },
  {
    id: 905,
    kind: 'check',
    state: 'success',
    title: 'feat(api): count people who install',
    minutes: 50,
    author: 'NguyenTuMinhLong',
  },
  {
    id: 906,
    kind: 'release',
    state: 'success',
    title: 'fix(registry,web): polish 4 components',
    minutes: 95,
    author: 'DaoDungVan',
    release: { target: 'vercel-admin', sha: 'f973a0242247196d5afc622db7a7b83bc5a5cf3a' },
  },
  {
    id: 907,
    kind: 'build',
    state: 'success',
    title: 'fix(registry,web): polish 4 components',
    minutes: 120,
    author: 'DaoDungVan',
  },
]

export function createMockActions(
  pause: () => Promise<unknown>,
  /** When each waiting run was approved. */
  approvedAt: Map<number, number>,
): Pick<ControlRoomSource, 'actions' | 'jobs' | 'rerun' | 'approval' | 'approve'> {
  const rerunAt = new Map<number, number>()
  const stateOf = ({ id, state }: Sample): PipelineState => {
    const asked = rerunAt.get(id) ?? approvedAt.get(id)
    if (asked === undefined) return state
    return Date.now() - asked < RERUN_MS ? 'running' : 'success'
  }

  return {
    actions: async () => {
      await pause()
      const actions = SAMPLES.map(({ minutes, ...sample }) => {
        const state = stateOf({ minutes, ...sample })
        return {
          ...sample,
          state,
          branch: sample.branch ?? 'main',
          release: sample.release ?? null,
          startedAt: new Date(Date.now() - minutes * 60_000).toISOString(),
          url: RUNS_URL,
          canRerun: state === 'failure',
        }
      })
      return { actions, checkedAt: new Date().toISOString() }
    },
    jobs: async (id): Promise<ControlRoomJobs> => {
      await pause()
      const sample = SAMPLES.find((entry) => entry.id === id)
      const state = sample ? stateOf(sample) : 'none'
      if (state === 'waiting') return [{ name: 'Migrate', state, url: RUNS_URL, steps: [] }]
      const steps = STEPS.map((name, index) => {
        if (state === 'success' || index < FAILED_AT) return { name, state: 'success' as const }
        return { name, state: index === FAILED_AT ? state : ('queued' as const) }
      })
      return [{ name: 'Lint / Typecheck / Test / Build', state, url: RUNS_URL, steps }]
    },
    approval: async () => {
      await pause()
      return { status: 'allowed', reviewers: ['DaoDungVan', 'NguyenTuMinhLong'] }
    },
    approve: async (id) => {
      await pause()
      approvedAt.set(id, Date.now())
    },
    rerun: async (id) => {
      await pause()
      rerunAt.set(id, Date.now())
    },
  }
}
