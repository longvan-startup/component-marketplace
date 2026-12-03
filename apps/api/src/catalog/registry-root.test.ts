import { describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

import { resolveRegistryRoot } from './registry-root'

function touch(path: string) {
  mkdirSync(path, { recursive: true })
  writeFileSync(join(path, 'image-accordion.tsx'), 'export function ImageAccordion() {}\n')
}

describe('resolveRegistryRoot', () => {
  test('uses the running bundle sibling when the inlined source path is gone', () => {
    const cwd = mkdtempSync(join(tmpdir(), 'registry-root-'))
    const bundled = join(cwd, 'apps/api/dist/registry')
    touch(bundled)

    const resolved = resolveRegistryRoot({
      moduleUrl: 'file:///app/apps/api/src/index.ts',
      cwd,
      argv1: 'apps/api/dist/index.js',
    })

    expect(resolved).toBe(bundled)
  })

  test('uses the source tree when the process is the unbundled module', () => {
    const cwd = mkdtempSync(join(tmpdir(), 'registry-root-'))
    const sourceRegistry = join(cwd, 'apps/api/registry')
    touch(sourceRegistry)

    const resolved = resolveRegistryRoot({
      moduleUrl: `file://${join(cwd, 'apps/api/src/index.ts')}`,
      cwd,
      argv1: 'apps/api/src/index.ts',
    })

    expect(resolved).toBe(sourceRegistry)
  })
})
