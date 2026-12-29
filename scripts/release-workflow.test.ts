import { describe, expect, test } from 'bun:test'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

type Step = { name?: string; if?: string; run?: string }
const workflow = Bun.YAML.parse(
  readFileSync(new URL('../.github/workflows/release.yml', import.meta.url), 'utf8'),
) as { jobs: { release: { steps: Step[] } } }
const steps = workflow.jobs.release.steps

/** Runs the first step of the release with fake settings; returns what it exports. */
function preflight(env: Record<string, string>) {
  const dir = mkdtempSync(join(tmpdir(), 'release-'))
  const file = join(dir, 'env')
  writeFileSync(file, '')
  try {
    const result = Bun.spawnSync(['bash', '-e', '-c', steps[0]?.run ?? ''], {
      env: {
        PATH: process.env.PATH ?? '',
        GITHUB_ENV: file,
        PRODUCTION_RELEASE_ENABLED: 'true',
        PROD_DATABASE_CONFIGURED: 'true',
        VERCEL_RELEASE_CONFIGURED: 'true',
        VERCEL_ORG_ID: 'team_x',
        SERVICES_PROJECT_ID: 'prj_market',
        ADMIN_PROJECT_ID: 'prj_admin',
        TARGET_SHA: 'a'.repeat(40),
        DEPLOYMENT_ID: 'dpl_x',
        ...env,
      },
    })
    return { ok: result.success, exported: readFileSync(file, 'utf8').trim() }
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
}

describe('production release targets', () => {
  test('each target promotes its own Vercel project', () => {
    expect(preflight({ TARGET: 'vercel-services' })).toEqual({
      ok: true,
      exported: 'VERCEL_PROJECT_ID=prj_market',
    })
    expect(preflight({ TARGET: 'vercel-admin', PROD_DATABASE_CONFIGURED: 'false' })).toEqual({
      ok: true,
      exported: 'VERCEL_PROJECT_ID=prj_admin',
    })
  })

  test('the admin never falls back to the marketplace project', () => {
    for (const env of [{ ADMIN_PROJECT_ID: '' }, { ADMIN_PROJECT_ID: 'prj_market' }]) {
      expect(preflight({ TARGET: 'vercel-admin', ...env })).toEqual({ ok: false, exported: '' })
    }
  })

  test('the marketplace still needs its database, and unknown targets fail', () => {
    expect(preflight({ TARGET: 'vercel-services', PROD_DATABASE_CONFIGURED: 'false' }).ok).toBe(
      false,
    )
    expect(preflight({ TARGET: 'other' }).ok).toBe(false)
  })

  test('only the marketplace runs migrations', () => {
    const migrate = steps.filter((step) => step.run?.includes('db:migrate'))
    expect(migrate).toHaveLength(1)
    expect(migrate[0]?.if).toContain("inputs.target == 'vercel-services'")
  })

  test('component releases are published after promotion, also on a retry', () => {
    const sync = steps.findIndex((step) => step.run?.includes('registry:sync'))
    const promote = steps.findIndex((step) => step.run?.includes('/promote/'))
    expect(promote).toBeGreaterThanOrEqual(0)
    expect(sync).toBeGreaterThan(promote)
    expect(steps[sync]?.if).toContain("inputs.target == 'vercel-services'")
    // Everything the sync needs must still run when the deployment is already live.
    for (const step of [steps[sync], steps.find((s) => s.run?.startsWith('bun install'))]) {
      expect(step?.if).not.toContain('already_live')
    }
  })
})
