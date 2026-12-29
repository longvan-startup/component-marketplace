import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

type Step = { name?: string; if?: string; run?: string }
function readSteps(file: string, job: string): Step[] {
  const url = new URL(`../.github/workflows/${file}`, import.meta.url)
  const workflow = Bun.YAML.parse(readFileSync(url, 'utf8')) as {
    jobs: Record<string, { steps: Step[] }>
  }
  return workflow.jobs[job]?.steps ?? []
}
const migrateSteps = readSteps('db-migrate.yml', 'migrate')
const releaseSteps = readSteps('release.yml', 'release')
const indexOfRun = (steps: Step[], text: string) =>
  steps.findIndex((step) => step.run?.includes(text))

/** Runs the first step of DB Migrate with a fake secret. */
function checkUrl(url: string) {
  const dir = mkdtempSync(join(tmpdir(), 'db-migrate-'))
  const output = join(dir, 'output')
  writeFileSync(output, '')
  try {
    const result = Bun.spawnSync(['bash', '-e', '-c', migrateSteps[0]?.run ?? ''], {
      env: { PATH: process.env.PATH ?? '', GITHUB_OUTPUT: output, DATABASE_URL_DIRECT: url },
    })
    return {
      ok: result.success,
      log: `${result.stdout}${result.stderr}`,
      output: readFileSync(output, 'utf8').trim(),
    }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

describe('DB Migrate configuration check', () => {
  test('accepts a direct Postgres URL and skips without a secret', () => {
    for (const scheme of ['postgres', 'postgresql']) {
      expect(checkUrl(`${scheme}://user:pw@ep-x.neon.tech/db`)).toMatchObject({
        ok: true,
        output: 'configured=true',
      })
    }
    expect(checkUrl('')).toMatchObject({ ok: true, output: 'configured=false' })
  })

  test('rejects another scheme or a pooled URL without printing it', () => {
    for (const [url, reason] of [
      ['https://user:hunter2@ep-x.neon.tech/db', 'postgres://'],
      ["psql 'postgresql://user:hunter2@ep-x.neon.tech/db'", 'postgres://'],
      ['postgresql://user:hunter2@ep-x-pooler.neon.tech/db', 'non-pooled'],
    ] as const) {
      const result = checkUrl(url)
      expect(result).toMatchObject({ ok: false, output: '' })
      expect(result.log).toContain(reason)
      expect(result.log).not.toContain('hunter2')
    }
  })
})

describe('checks after migrating', () => {
  test('DB Migrate reads the journal, then probes the live API', () => {
    const migrate = indexOfRun(migrateSteps, 'db:migrate')
    const journal = indexOfRun(migrateSteps, 'check-migrations.ts')
    expect(migrate).toBeGreaterThan(0)
    expect(journal).toBeGreaterThan(migrate)
    expect(indexOfRun(migrateSteps, 'probe-health-db.sh')).toBeGreaterThan(journal)
  })

  test('the release probes after promotion, only for the marketplace', () => {
    const probe = indexOfRun(releaseSteps, 'probe-health-db.sh')
    expect(probe).toBeGreaterThan(indexOfRun(releaseSteps, '/promote/'))
    expect(releaseSteps[probe]?.if).toContain("inputs.target == 'vercel-services'")
    expect(releaseSteps[probe]?.if).not.toContain('already_live')
  })
})

/** Runs the probe against a local server that answers with `replies` in turn. */
async function probe(replies: { status: number; database: string }[]) {
  let calls = 0
  using server = Bun.serve({
    port: 0,
    hostname: '127.0.0.1',
    fetch() {
      const reply = replies[Math.min(calls, replies.length - 1)]
      calls += 1
      return Response.json({ database: reply?.database }, { status: reply?.status })
    },
  })
  const child = Bun.spawn(['bash', 'scripts/probe-health-db.sh'], {
    cwd: join(import.meta.dir, '..'),
    env: {
      PATH: process.env.PATH ?? '',
      NO_PROXY: '127.0.0.1',
      PROBE_DELAY_SECONDS: '0',
      API_HEALTH_DB_URL: replies.length > 0 ? server.url.href : '',
    },
    stdout: 'pipe',
  })
  const log = await new Response(child.stdout).text()
  return { ok: (await child.exited) === 0, calls, log }
}

describe('probe-health-db.sh', () => {
  const healthy = { status: 200, database: 'connected' }
  const pending = { status: 503, database: 'migrations_pending' }

  test('passes on a healthy API, also after a failed attempt', async () => {
    expect(await probe([healthy])).toMatchObject({ ok: true, calls: 1 })
    expect(await probe([pending, healthy])).toMatchObject({ ok: true, calls: 2 })
  })

  test('fails after three attempts and names the state', async () => {
    const result = await probe([pending])
    expect(result).toMatchObject({ ok: false, calls: 3 })
    expect(result.log).toContain('migrations_pending')
    expect(await probe([{ status: 200, database: 'other' }])).toMatchObject({ ok: false })
  })

  test('skips when no address is configured', async () => {
    expect(await probe([])).toMatchObject({ ok: true, calls: 0 })
  })
})
