import { beforeEach, describe, expect, test } from 'bun:test'
import { controlRoomActionsResponseSchema } from '@marketplace/shared'
import { ApiHttpError } from '../errors'
import { createActions } from './actions'
import { createApproval } from './approval'
import { createGitHubClient } from './github'

const SHA = 'c'.repeat(40)
let nextId = 1
function run(file: string, conclusion: string | null, extra: object = {}) {
  return {
    id: nextId++,
    path: `.github/workflows/${file}`,
    head_branch: 'main',
    head_sha: SHA,
    actor: { login: 'dev' },
    display_title: 'a title',
    status: conclusion ? 'completed' : 'in_progress',
    conclusion,
    html_url: 'https://github.com/o/r/actions/runs/1',
    created_at: '2026-12-31T08:00:00Z',
    updated_at: '2026-12-31T08:00:00Z',
    head_commit: { message: 'fix: it\n\nbody', timestamp: '2026-12-31T08:00:00Z', author: null },
    ...extra,
  }
}

let runs: ReturnType<typeof run>[]
let posted: string[]
let bodies: unknown[]
let pending: object[]
let approveStatus: number
const reviewer = (id: number, login: string) => ({ type: 'User', reviewer: { id, login } })
const fakeFetch = (async (input: string, init?: RequestInit) => {
  const path = String(input).replace('https://api.github.com/repos/o/r', '')
  if (init?.method === 'POST') {
    posted.push(path)
    bodies.push(JSON.parse(String(init.body)))
    if (path.endsWith('/pending_deployments')) {
      const message = 'Resource not accessible by integration'
      return Response.json(approveStatus === 200 ? [] : { message }, { status: approveStatus })
    }
    return new Response('{}', { status: 201 })
  }
  if (path.startsWith('/actions/runs?')) return Response.json({ workflow_runs: runs })
  if (path.endsWith('/pending_deployments')) return Response.json(pending)
  if (path.endsWith('/jobs')) {
    const step = { name: 'Lint', status: 'completed', conclusion: 'failure' }
    const job = { name: 'Check', status: 'completed', conclusion: 'failure', html_url: null }
    return Response.json({ jobs: [{ ...job, steps: [step] }, job] })
  }
  const found = runs.find(({ id }) => path === `/actions/runs/${id}`)
  return found ? Response.json(found) : new Response(null, { status: 404 })
}) as unknown as typeof fetch

const github = createGitHubClient({ token: 't', repository: 'o/r', fetchImpl: fakeFetch })
const actions = () => createActions(github, () => new Date('2026-12-31T09:00:00Z'))
const approval = () => createApproval(github, actions().find)
const codeOf = (promise: Promise<unknown>) =>
  promise.then(
    () => 'no error',
    (error) => (error instanceof ApiHttpError ? error.code : String(error)),
  )

beforeEach(() => {
  runs = []
  posted = []
  bodies = []
  approveStatus = 200
  pending = [
    {
      environment: { id: 5 },
      current_user_can_approve: true,
      reviewers: [reviewer(7, 'dev'), reviewer(8, 'long')],
    },
  ]
})

describe('actions list', () => {
  test('keeps the four workflows, and what waits for approval comes first', async () => {
    runs = [
      run('auto-issue.yml', 'success'),
      run('cd.yml', 'skipped'),
      run('ci.yml', 'success'),
      run('db-migrate.yml', null, { status: 'waiting' }),
      run('release.yml', 'success', {
        display_title: `Production release - vercel-admin - ${SHA}`,
      }),
    ]
    const response = controlRoomActionsResponseSchema.parse(await actions().list())
    expect(response.actions.map(({ kind, state }) => `${kind} ${state}`)).toEqual([
      'database waiting',
      'check success',
      'release success',
    ])
    expect(response.actions[1]?.title).toBe('fix: it')
    expect(response.actions[2]?.release).toEqual({ target: 'vercel-admin', sha: SHA })
  })

  test('a merge commit reads as the title of its pull request', async () => {
    const message = 'Merge pull request #5 from o/feat\n\nfeat(web): new page'
    const head_commit = { message, timestamp: '2026-12-31T08:00:00Z', author: null }
    runs = [run('cd.yml', 'success', { head_commit })]
    expect((await actions().list()).actions[0]?.title).toBe('feat(web): new page')
  })

  test('only the newest check of a branch is shown', async () => {
    const branch = { head_branch: 'feat/x' }
    runs = [
      run('ci.yml', null, branch),
      run('ci.yml', 'cancelled', branch),
      run('ci.yml', 'failure'),
    ]
    const { actions: shown } = await actions().list()
    expect(shown.map(({ branch: name, state }) => [name, state])).toEqual([
      ['feat/x', 'running'],
      ['main', 'failure'],
    ])
  })
})

describe('one run', () => {
  test('lists its jobs, also one that has no steps yet', async () => {
    runs = [run('ci.yml', 'failure')]
    const jobs = await actions().jobs(runs[0]?.id ?? 0)
    expect(jobs.map(({ steps }) => steps)).toEqual([[{ name: 'Lint', state: 'failure' }], []])
  })

  test('a failed check or build can run again', async () => {
    runs = [run('ci.yml', 'failure'), run('cd.yml', 'failure')]
    for (const { id } of runs) await actions().rerun(id)
    expect(posted).toEqual(runs.map(({ id }) => `/actions/runs/${id}/rerun-failed-jobs`))
  })

  test('a release, a migration, a green run and an unknown workflow cannot', async () => {
    runs = [
      run('release.yml', 'failure'),
      run('db-migrate.yml', 'failure'),
      run('ci.yml', 'success'),
      run('publish-cli.yml', 'failure'),
    ]
    const codes = await Promise.all(runs.map(({ id }) => codeOf(actions().rerun(id))))
    expect(codes).toEqual([
      'ACTION_NOT_RERUNNABLE',
      'ACTION_NOT_RERUNNABLE',
      'ACTION_NOT_RERUNNABLE',
      'NOT_FOUND',
    ])
    expect(await codeOf(actions().rerun(999_999))).toBe('NOT_FOUND')
    expect(posted).toEqual([])
  })
})

describe('approval', () => {
  const waiting = (file = 'release.yml') => {
    const found = run(file, null, { status: 'waiting' })
    runs = [found]
    return found.id
  }

  test('a required reviewer approves every waiting environment', async () => {
    const id = waiting()
    expect(await approval().read(id, '7')).toEqual({
      status: 'allowed',
      reviewers: ['dev', 'long'],
    })
    await approval().approve(id, '7')
    expect(posted).toEqual([`/actions/runs/${id}/pending_deployments`])
    expect(bodies).toEqual([
      {
        environment_ids: [5],
        state: 'approved',
        comment: 'Approved in the Control Room',
      },
    ])
  })

  test('write access alone is not enough, nor is being on the list of only one environment', async () => {
    const id = waiting('db-migrate.yml')
    expect((await approval().read(id, '9')).status).toBe('not-reviewer')
    expect(await codeOf(approval().approve(id, '9'))).toBe('APPROVER_REQUIRED')
    pending.push({
      environment: { id: 6 },
      current_user_can_approve: true,
      reviewers: [reviewer(8, 'long')],
    })
    expect(await codeOf(approval().approve(id, '7'))).toBe('APPROVER_REQUIRED')
    expect(posted).toEqual([])
  })

  test('a team with the same number as the person does not count', async () => {
    const id = waiting()
    pending = [
      {
        environment: { id: 5 },
        current_user_can_approve: true,
        reviewers: [{ type: 'Team', reviewer: { id: 7, name: 'Core' } }],
      },
    ]
    expect(await approval().read(id, '7')).toEqual({
      status: 'not-reviewer',
      reviewers: ['Core'],
    })
  })

  test('says so when the GitHub App may not approve', async () => {
    const id = waiting()
    approveStatus = 403
    expect(await codeOf(approval().approve(id, '7'))).toBe('APPROVAL_NOT_SET_UP')
    pending = [{ ...pending[0], current_user_can_approve: false }]
    expect((await approval().read(id, '7')).status).toBe('not-set-up')
    expect(await codeOf(approval().approve(id, '7'))).toBe('APPROVAL_NOT_SET_UP')
    expect(posted).toHaveLength(1)
  })

  test('only a waiting release or database update can be approved', async () => {
    runs = [run('release.yml', 'success'), run('ci.yml', null, { status: 'waiting' })]
    for (const { id } of runs) {
      expect(await codeOf(approval().approve(id, '7'))).toBe('APPROVAL_NOT_WAITING')
    }
    const id = waiting()
    pending = []
    expect(await codeOf(approval().approve(id, '7'))).toBe('APPROVAL_NOT_WAITING')
    expect(posted).toEqual([])
  })
})
