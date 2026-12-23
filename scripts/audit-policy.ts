import { spawnSync } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

/**
 * Validates individually approved advisory exception records without suppressing scan findings.
 * Ported from tan-tao-university/ttu-platform.
 */
export function advisoryExceptionErrors(records: unknown, now: Date): string[] {
  if (!Array.isArray(records)) return ['Exceptions must be an array.']
  const errors: string[] = []
  const seen = new Set<string>()
  for (const [index, record] of records.entries()) {
    if (!record || typeof record !== 'object' || Array.isArray(record)) {
      errors.push(`Exception ${index}: invalid record.`)
      continue
    }
    const fields = [
      'advisory',
      'package',
      'version',
      'dependencyPath',
      'exposure',
      'reason',
      'owner',
      'issue',
      'expiry',
      'approval',
    ]
    const rec = record as Record<string, unknown>
    if (fields.some((field) => typeof rec[field] !== 'string' || !(rec[field] as string).trim())) {
      errors.push(`Exception ${index}: all evidence fields are required.`)
      continue
    }
    const advisory = rec.advisory as string
    const pkg = rec.package as string
    const version = rec.version as string
    const dependencyPath = rec.dependencyPath as string
    const owner = rec.owner as string
    const issue = rec.issue as string
    const expiry = rec.expiry as string
    const approval = rec.approval as string

    const identity = `${advisory}\0${pkg}\0${version}\0${dependencyPath}`
    if (seen.has(identity)) errors.push(`Exception ${index}: duplicate identity.`)
    seen.add(identity)
    if (
      !/^GHSA-[a-z0-9-]+$/.test(advisory) ||
      !/^https:\/\/github\.com\/[^/]+\/[^/]+\/issues\/\d+$/.test(issue)
    ) {
      errors.push(`Exception ${index}: invalid advisory or issue reference.`)
    }
    if (
      !/^@[a-zA-Z0-9-]+$/.test(owner) ||
      !/^https:\/\/github\.com\/[^/]+\/[^/]+\/(?:issues|pull)\/\d+#(?:issuecomment-|pullrequestreview-)\d+$/.test(
        approval,
      )
    ) {
      errors.push(`Exception ${index}: invalid owner or approval reference.`)
    }
    if (
      !/^\d{4}-\d{2}-\d{2}$/.test(expiry) ||
      Number.isNaN(Date.parse(`${expiry}T00:00:00Z`)) ||
      new Date(`${expiry}T00:00:00Z`).toISOString().slice(0, 10) !== expiry ||
      now.toISOString().slice(0, 10) > expiry
    ) {
      errors.push(`Exception ${index}: invalid or expired date.`)
    }
  }
  return errors
}

/**
 * Evaluates Bun audit JSON output conservatively when runtime exposure has not been established.
 */
export function blockingAdvisories(report: unknown): string[] {
  if (!report || typeof report !== 'object' || Array.isArray(report)) {
    throw new Error('Invalid audit output.')
  }
  const blocked: string[] = []
  for (const [pkg, items] of Object.entries(report)) {
    if (!Array.isArray(items)) throw new Error(`Invalid advisory list for ${pkg}.`)
    for (const item of items) {
      if (
        !item ||
        typeof item !== 'object' ||
        typeof (item as { url?: unknown }).url !== 'string' ||
        !['critical', 'high', 'moderate', 'low'].includes(
          (item as { severity?: string }).severity ?? '',
        )
      ) {
        throw new Error(`Invalid advisory for ${pkg}.`)
      }
      const { url, severity } = item as { url: string; severity: string }
      if (severity === 'critical' || severity === 'high') {
        blocked.push(`${pkg}: ${url} (${severity}; exposure unknown)`)
      } else {
        console.log(`Review ${pkg}: ${url} (${severity}).`)
      }
    }
  }
  return blocked
}

if (import.meta.main) {
  try {
    const exceptions = JSON.parse(
      readFileSync(resolve(import.meta.dir, 'advisory-exceptions.json'), 'utf8'),
    )
    const exceptionErrors = advisoryExceptionErrors(exceptions, new Date())
    if (exceptionErrors.length) throw new Error(exceptionErrors.join('\n'))
    const scan = spawnSync('bun', ['audit', '--json'], { encoding: 'utf8' })
    if (scan.error || (scan.status !== 0 && scan.status !== 1)) {
      throw new Error('Audit scan failed.')
    }
    const report = JSON.parse(scan.stdout)
    const failures = blockingAdvisories(report)
    if (scan.status === 1 && Object.keys(report).length === 0) {
      throw new Error('Audit reported failure without advisories.')
    }
    if (failures.length) throw new Error(failures.join('\n'))
    console.log('Dependency advisory gate: PASS')
  } catch (error) {
    console.error(`Dependency advisory gate: FAIL — ${error}`)
    process.exitCode = 1
  }
}
