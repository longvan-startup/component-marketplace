import { expect, test } from 'bun:test'
import { mkdtempSync, rmSync, symlinkSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

// Runs under Node because Bun resolves the symlink itself and would hide the bug.
test('runs through a symlink, as npm and npx start it', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'luva-ui-bin-'))
  try {
    const built = await Bun.build({
      entrypoints: [join(import.meta.dir, 'index.ts')],
      outdir: dir,
      naming: 'index.mjs',
      target: 'node',
    })
    expect(built.success).toBe(true)
    const bin = join(dir, 'luva-ui')
    symlinkSync(join(dir, 'index.mjs'), bin)

    const help = Bun.spawnSync(['node', bin, '--help'])
    expect(help.stdout.toString()).toContain('luva-ui')
    expect(help.exitCode).toBe(0)

    const unknown = Bun.spawnSync(['node', bin, 'no-such-command'])
    expect(unknown.stderr.toString()).toContain('Error:')
    expect(unknown.exitCode).toBe(2)
  } finally {
    rmSync(dir, { recursive: true, force: true })
  }
})
