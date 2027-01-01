import { afterAll, beforeEach, describe, expect, spyOn, test } from 'bun:test'
import { apiErrorSchema, controlRoomResponseSchema } from '@marketplace/shared'
import express from 'express'
import { ApiHttpError } from '../errors'
import type { GitHubConnection } from './connection/connection'
import { createGitHubClient } from './github'
import type { GitHubRun } from './github-schemas'
import { registerControlRoomRoutes } from './routes'
import { liveRelease, parseStagedArtifact, releaseOf } from './runs'
import { createControlRoom } from './service'

const OLD = 'a'.repeat(40)
const NEW = 'b'.repeat(40)
const TOKEN = 'github-token-value'
const SECRET = 'bypass-secret-value'

let nextId = 1
function run(title: string, conclusion: string | null, day: number, extra = {}): GitHubRun {
  const at = `2026-12-${String(day).padStart(2, '0')}T08:00:00Z`
  return {
    id: nextId++,
    head_sha: NEW,
    display_title: title,
    status: conclusion ? 'completed' : 'in_progress',
    conclusion,
    html_url: 'https://github.com/o/r/actions/runs/1',
    created_at: at,
    updated_at: at,
    head_commit: { message: 'feat: new\n\nbody', timestamp: at, author: { name: 'Dev' } },
    ...extra,
  }
}
const release = (sha: string, conclusion: string | null, day: number, extra = {}) =>
  run(`Production release - vercel-services - ${sha}`, conclusion, day, extra)

/** What the fake GitHub holds. Each test changes only what it is about. */
let world: {
  releases: GitHubRun[]
  artifacts: string[]
  compare: object
  /** Files of the migrations folder, by commit. */
  migrations: Record<string, string[]>
  status: number
  refusal: string
  permission: string
}
let dispatched: unknown[]
let calls: string[]

const fakeFetch = (async (input: string, init?: RequestInit) => {
  const path = String(input).replace('https://api.github.com/repos/o/r', '')
  calls.push(path)
  if (world.status !== 200) return new Response(world.refusal, { status: world.status })
  if (path.endsWith('/user/7')) return Response.json({ login: 'dev' })
  if (path.endsWith('/collaborators/dev/permission')) {
    return Response.json({ permission: world.permission, user: { id: 7 } })
  }
  if (init?.method === 'POST') {
    dispatched.push(JSON.parse(String(init.body)))
    return new Response(null, { status: 204 })
  }
  if (path.includes('/release.yml/')) return Response.json({ workflow_runs: world.releases })
  if (path.includes('/ci.yml/')) return Response.json({ workflow_runs: [run('ci', 'success', 9)] })
  if (path.includes('/cd.yml/')) return Response.json({ workflow_runs: [run('cd', 'success', 9)] })
  if (path.includes('/artifacts')) {
    const artifacts = world.artifacts.map((name) => ({ name, expired: false }))
    return Response.json({ artifacts })
  }
  if (path.includes('/jobs')) {
    const steps = [{ name: 'Promote', status: 'completed', conclusion: 'success' }]
    return Response.json({
      jobs: [
        { name: 'Release', status: 'completed', conclusion: 'success', html_url: null, steps },
      ],
    })
  }
  if (path.includes('/compare/')) return Response.json(world.compare)
  const folder = /^\/contents\/packages\/db\/drizzle\?ref=(\w+)$/.exec(path)
  if (folder?.[1]) {
    const files = (world.migrations[folder[1]] ?? []).map((name) => ({ name, type: 'file' }))
    return Response.json([...files, { name: 'meta', type: 'dir' }])
  }
  return new Response(null, { status: 404 })
}) as unknown as typeof fetch

function room() {
  return createControlRoom({
    github: createGitHubClient({ token: TOKEN, repository: 'o/r', fetchImpl: fakeFetch }),
    previewSecrets: { 'vercel-services': SECRET },
    now: () => new Date('2026-12-10T00:00:00Z'),
  })
}

beforeEach(() => {
  dispatched = []
  calls = []
  world = {
    status: 200,
    refusal: '',
    permission: 'write',
    releases: [release(OLD, 'success', 1)],
    artifacts: [`staged.vercel-services.${NEW}.dpl_New1.web-abc.vercel.app`],
    migrations: {},
    compare: {
      status: 'ahead',
      total_commits: 3,
      commits: [
        { sha: OLD, commit: { message: 'Merge pull request #1 from o/x', author: null } },
        { sha: OLD, commit: { message: 'first', author: null } },
        { sha: NEW, commit: { message: 'second\n\nbody', author: null } },
      ],
      files: [
        { filename: 'packages/db/drizzle/0025_installs.sql', status: 'added' },
        { filename: 'packages/db/drizzle/meta/_journal.json', status: 'modified' },
      ],
    },
  }
})

const services = async () => (await room().overview()).targets[0]
const codeOf = (promise: Promise<unknown>) =>
  promise.then(
    () => 'no error',
    (error) => (error instanceof ApiHttpError ? error.code : String(error)),
  )

describe('reading GitHub runs', () => {
  test('only a release run title with a known target and full SHA counts', () => {
    expect(releaseOf(release(OLD, 'success', 1))).toEqual({ target: 'vercel-services', sha: OLD })
    expect(releaseOf(run('Production release - other - abc', 'success', 1))).toBeNull()
  })

  test('dispatching an old version again does not make it the live one', () => {
    const runs = [
      release(OLD, 'success', 5),
      release(NEW, 'success', 3),
      release(OLD, 'success', 1),
    ]
    expect(liveRelease(runs)?.display_title).toContain(NEW)
  })

  test('refuses an artifact that names another host', () => {
    const name = `staged.vercel-admin.${NEW}.dpl_x.evil.example.com`
    expect(parseStagedArtifact(name)).toBeNull()
  })
})

describe('overview', () => {
  test('shows what the ready build adds to the live version, newest first', async () => {
    const target = await services()
    expect(target?.live?.sha).toBe(OLD)
    expect(target?.candidate).toEqual({
      sha: NEW,
      deploymentId: 'dpl_New1',
      canPreview: true,
    })
    expect(target?.pending.commits.map((commit) => commit.title)).toEqual(['second', 'first'])
    expect(target?.pending.total).toBe(2)
    expect(target?.pending.migrations).toEqual(['0025_installs.sql'])
    expect(target?.action).toBe('release')
  })

  test('finds the migrations GitHub leaves out of a comparison of 300 files', async () => {
    const files = Array.from({ length: 300 }, (_, i) => ({ filename: `a/${i}`, status: 'added' }))
    world.compare = { ...world.compare, files }
    world.migrations = {
      [OLD]: ['0024_old.sql'],
      [NEW]: ['0024_old.sql', '0025_installs.sql', 'notes.md'],
    }
    expect((await services())?.pending.migrations).toEqual(['0025_installs.sql'])
  })

  test('a build that is older than the live version is not offered', async () => {
    world.compare = { ...world.compare, status: 'behind', commits: [], total_commits: 0 }
    expect((await services())?.action).toBe('up-to-date')
  })

  test('a failed release of the same build asks for a retry', async () => {
    world.releases = [release(NEW, 'failure', 4), ...world.releases]
    const target = await services()
    expect(target?.action).toBe('retry')
    expect(target?.retryRunId).toBe(world.releases[0]?.id ?? 0)
  })

  test('a run waiting for approval counts as in progress', async () => {
    world.releases = [release(NEW, null, 4, { status: 'waiting' }), ...world.releases]
    const target = await services()
    expect(target?.run?.state).toBe('waiting')
    expect(target?.action).toBe('in-progress')
  })

  test('without a recorded build there is nothing to release', async () => {
    world.artifacts = []
    expect((await services())?.action).toBe('no-build')
    // The newest commit of main is live already, so nothing is missing either.
    world.releases = [release(NEW, 'success', 4)]
    expect((await services())?.action).toBe('up-to-date')
  })

  test('several readers share one set of GitHub calls', async () => {
    const shared = room()
    await Promise.all([shared.overview(), shared.overview()])
    expect(calls.filter((path) => path.includes('/release.yml/'))).toHaveLength(1)
  })
})

describe('starting a release', () => {
  test('sends the deployment ID the server found', async () => {
    await room().start({ target: 'vercel-services', sha: NEW })
    expect(dispatched).toEqual([
      {
        ref: 'main',
        inputs: {
          target: 'vercel-services',
          target_sha: NEW,
          vercel_deployment_id: 'dpl_New1',
        },
      },
    ])
  })

  test('refuses a build that is no longer the newest', async () => {
    const start = room().start({ target: 'vercel-services', sha: OLD })
    expect(await codeOf(start)).toBe('RELEASE_CANDIDATE_CHANGED')
    expect(dispatched).toEqual([])
  })

  test('refuses while another release runs, and when the version is live', async () => {
    world.releases = [release(NEW, null, 4), ...world.releases]
    const body = { target: 'vercel-services', sha: NEW } as const
    expect(await codeOf(room().start(body))).toBe('RELEASE_IN_PROGRESS')
    world.releases = [release(NEW, 'success', 4)]
    expect(await codeOf(room().start(body))).toBe('RELEASE_UP_TO_DATE')
    expect(dispatched).toEqual([])
  })

  test('a retry must name the failed run', async () => {
    world.releases = [release(NEW, 'failure', 4), ...world.releases]
    const body = { target: 'vercel-services', sha: NEW } as const
    expect(await codeOf(room().start(body))).toBe('RELEASE_RETRY_REQUIRED')
    await room().start({ ...body, retryRunId: world.releases[0]?.id })
    expect(dispatched).toMatchObject([
      { inputs: { retry_failed_run_id: String(world.releases[0]?.id) } },
    ])
  })
})

describe('routes', () => {
  const servers: { close: () => void }[] = []
  const log = spyOn(console, 'log').mockImplementation(() => {})
  afterAll(() => {
    for (const server of servers) server.close()
    log.mockRestore()
  })

  function serve(options: { allowed?: boolean; configured?: boolean; account?: string } = {}) {
    const { allowed = true, configured = true, account = '7' } = options
    const connection = { accountId: account, login: 'dev', token: TOKEN } as GitHubConnection
    const shared = room()
    const app = express()
    const api = express.Router()
    app.use(express.json(), api)
    registerControlRoomRoutes(api, {
      adminGuard: [
        (req, res, next) => {
          if (!allowed) return void res.status(403).end()
          req.authSession = { user: { id: 'admin-1' } } as typeof req.authSession
          next()
        },
      ],
      setup: configured
        ? {
            pageUrl: 'https://admin.test/control-room',
            connections: { current: () => (account ? connection : null) } as never,
            roomOf: () => shared,
          }
        : null,
    })
    app.use(((error, _req, res, _next) => {
      const status = error.status ?? 500
      res.status(status).json({ code: error.code ?? 'X', message: error.message, status })
    }) as express.ErrorRequestHandler)
    const server = app.listen(0)
    servers.push(server)
    return `http://127.0.0.1:${(server.address() as { port: number }).port}/admin/control-room`
  }

  test('answers with the shared contract and never the secrets', async () => {
    const response = await fetch(serve())
    const text = await response.text()
    expect(response.headers.get('cache-control')).toBe('no-store')
    const body = controlRoomResponseSchema.parse(JSON.parse(text))
    expect(body.targets).toHaveLength(2)
    expect(body.repositoryUrl).toBe('https://github.com/o/r')
    expect(body.viewer).toEqual({ login: 'dev' })
    expect(text).not.toContain(SECRET)
    expect(text).not.toContain(TOKEN)
  })

  test('every route is behind the admin guard', async () => {
    const base = serve({ allowed: false })
    expect((await fetch(base)).status).toBe(403)
    expect((await fetch(`${base}/preview/vercel-services`)).status).toBe(403)
    expect((await fetch(`${base}/releases`, { method: 'POST' })).status).toBe(403)
    expect((await fetch(`${base}/actions`)).status).toBe(403)
    expect((await fetch(`${base}/actions/1/jobs`)).status).toBe(403)
    expect((await fetch(`${base}/actions/1/rerun`, { method: 'POST' })).status).toBe(403)
    expect((await fetch(`${base}/actions/1/approval`)).status).toBe(403)
    expect((await fetch(`${base}/actions/1/approve`, { method: 'POST' })).status).toBe(403)
    expect(calls).toEqual([])
  })

  const post = (base: string, body: object = { target: 'vercel-services', sha: NEW }) =>
    fetch(`${base}/releases`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify(body),
    })
  const refusal = async (response: Response) => [
    response.status,
    apiErrorSchema.parse(await response.json()).code,
  ]

  test('an admin who can only read the public repository is refused everywhere', async () => {
    world.permission = 'read'
    const base = serve()
    const refused = [403, 'REPOSITORY_ACCESS_REQUIRED']
    expect(await refusal(await fetch(base))).toEqual(refused)
    expect(await refusal(await fetch(`${base}/preview/vercel-services`))).toEqual(refused)
    expect(await refusal(await post(base))).toEqual(refused)
    expect(await refusal(await fetch(`${base}/actions`))).toEqual(refused)
    const rerun = await fetch(`${base}/actions/1/rerun`, { method: 'POST' })
    expect(await refusal(rerun)).toEqual(refused)
    const approve = await fetch(`${base}/actions/1/approve`, { method: 'POST' })
    expect(await refusal(approve)).toEqual(refused)
    expect(dispatched).toEqual([])
  })

  test('an admin who has not connected GitHub is told to', async () => {
    const response = await fetch(serve({ account: '' }))
    expect(await refusal(response)).toEqual([403, 'GITHUB_CONNECTION_REQUIRED'])
    expect(calls).toEqual([])
  })

  test('an account GitHub does not know, or an ID that is not a number, gets nothing', async () => {
    for (const account of ['99', '../orgs/o']) {
      const response = await fetch(serve({ account }))
      expect(await refusal(response)).toEqual([403, 'REPOSITORY_ACCESS_REQUIRED'])
    }
    expect(calls).toHaveLength(1)
  })

  test('reads keep the permission for a while, a release asks GitHub again', async () => {
    const base = serve()
    expect((await fetch(base)).status).toBe(200)
    world.permission = 'read'
    expect((await fetch(base)).status).toBe(200)
    expect((await post(base)).status).toBe(403)
    expect((await fetch(base)).status).toBe(403)
    expect(dispatched).toEqual([])
  })

  test('says so when the GitHub App is not set', async () => {
    const response = await fetch(serve({ configured: false }))
    expect(response.status).toBe(503)
    expect(apiErrorSchema.parse(await response.json()).code).toBe('CONTROL_ROOM_NOT_CONFIGURED')
  })

  test('preview redirects to the staged build, and is 404 without its secret', async () => {
    const base = serve()
    const ready = await fetch(`${base}/preview/vercel-services`, { redirect: 'manual' })
    expect(ready.status).toBe(302)
    const target = new URL(ready.headers.get('location') ?? '')
    expect(target.host).toBe('web-abc.vercel.app')
    expect(target.searchParams.get('x-vercel-protection-bypass')).toBe(SECRET)
    expect((await fetch(`${base}/preview/vercel-admin`)).status).toBe(404)
    expect((await fetch(`${base}/preview/else`)).status).toBe(404)
  })

  test('a refusal by GitHub keeps its reason, but not its text', async () => {
    const reasons: [number, string, number, string][] = [
      [401, TOKEN, 403, 'GITHUB_CONNECTION_REQUIRED'],
      [403, 'Resource not accessible by integration', 502, 'GITHUB_APP_NOT_ALLOWED'],
      [403, 'Must have push access to view it', 403, 'REPOSITORY_ACCESS_REQUIRED'],
      [403, `API rate limit exceeded ${TOKEN}`, 502, 'GITHUB_REFUSED'],
    ]
    for (const [githubStatus, text, status, code] of reasons) {
      world.status = githubStatus
      world.refusal = text
      const answer = await (await fetch(serve())).text()
      expect(apiErrorSchema.parse(JSON.parse(answer))).toMatchObject({ status, code })
      expect(answer).not.toContain(text)
    }
  })

  test('starts a release, and rejects a body with a deployment ID of its own', async () => {
    const base = serve()
    const body = { target: 'vercel-services', sha: NEW }
    expect((await post(base, { ...body, deploymentId: 'dpl_other' })).status).toBe(422)
    expect((await post(base, body)).status).toBe(202)
    expect(dispatched).toHaveLength(1)
  })
})
