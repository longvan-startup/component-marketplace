import { afterEach, describe, expect, test } from 'bun:test'
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { dirname, join, resolve } from 'node:path'
import {
  findLeakedProSlugs,
  MOVED_PRO_SLUGS,
  mergeProSource,
  releaseProComponent,
} from './pro-source'
import { GENERATED_FILE_REL } from './registry-codegen'

const tempDirs: string[] = []
afterEach(() => {
  for (const dir of tempDirs.splice(0)) rmSync(dir, { recursive: true, force: true })
})

function makeDir(files: Record<string, unknown>): string {
  const dir = mkdtempSync(join(tmpdir(), 'pro-source-'))
  tempDirs.push(dir)
  for (const [path, content] of Object.entries(files)) {
    const full = join(dir, path)
    mkdirSync(dirname(full), { recursive: true })
    writeFileSync(full, typeof content === 'string' ? content : JSON.stringify(content))
  }
  return dir
}

const item = (slug: string, extra: Record<string, unknown> = {}) => ({
  slug,
  name: slug,
  category: 'tool',
  accessTier: 'pro',
  latestVersion: '1.0.0',
  entry: `${slug}.tsx`,
  exportName: 'Demo',
  registryDependencies: ['@luva/frame-loop'],
  ...extra,
})

const makeRoot = (items: unknown[] = [item('free-one', { accessTier: 'free' })]) =>
  makeDir({
    'packages/registry/registry.json': items,
    'packages/registry/src/_shared/frame-loop.ts': 'export const loop = 1\n',
  })

const makePro = (extra: Record<string, unknown> = {}, files: Record<string, unknown> = {}) =>
  makeDir({
    'registry.json': [item('secret-one', extra)],
    'src/secret-one/secret-one.tsx':
      "import { loop } from '../_shared/frame-loop'\nexport function Demo() {\n  return <p>{loop}</p>\n}\n",
    'src/secret-one/LICENSE.txt': 'Pro licence\n',
    ...files,
  })

describe('pro-source', () => {
  test('releases into the private repository, then merges into the public tree', async () => {
    const root = makeRoot()
    const pro = makePro()
    await releaseProComponent(pro, 'secret-one', '1.0.0', root)
    expect(existsSync(join(root, 'apps/api/registry/secret-one'))).toBe(false)
    expect(existsSync(join(pro, 'releases/secret-one/1.0.0/LICENSE.txt'))).toBe(true)
    await expect(releaseProComponent(pro, 'secret-one', '1.0.0', root)).rejects.toThrow('never')

    expect(await mergeProSource(pro, root, new Set())).toEqual(['secret-one'])
    const manifest = JSON.parse(readFileSync(join(root, 'packages/registry/registry.json'), 'utf8'))
    expect(manifest.map((entry: { slug: string }) => entry.slug)).toEqual([
      'free-one',
      'secret-one',
    ])
    expect(existsSync(join(root, 'packages/registry/src/secret-one/secret-one.tsx'))).toBe(true)
    expect(existsSync(join(root, 'apps/api/registry/secret-one/1.0.0/release.json'))).toBe(true)
    expect(readFileSync(join(root, GENERATED_FILE_REL), 'utf8')).toContain("'secret-one'")
    // The merged tree must never be committed to the public repository.
    expect(await findLeakedProSlugs(root)).toEqual(['secret-one'])
  })

  test('refuses changed code and leaves the public tree alone', async () => {
    const root = makeRoot()
    const pro = makePro()
    await releaseProComponent(pro, 'secret-one', '1.0.0', root)
    writeFileSync(join(pro, 'src/secret-one/secret-one.tsx'), 'export const Demo = () => null\n')
    await expect(mergeProSource(pro, root, new Set())).rejects.toThrow('differs from release')
    writeFileSync(join(pro, 'releases/secret-one/1.0.0/secret-one.tsx'), 'tampered')
    await expect(mergeProSource(pro, root, new Set())).rejects.toThrow('Checksum mismatch')
    expect(existsSync(join(root, 'packages/registry/src/secret-one'))).toBe(false)
    expect(readFileSync(join(root, 'packages/registry/registry.json'), 'utf8')).not.toContain(
      'secret-one',
    )
  })

  test('refuses a Free item, a taken slug and a missing licence', async () => {
    await expect(
      mergeProSource(makePro({ accessTier: 'free' }), makeRoot(), new Set()),
    ).rejects.toThrow('only Pro')
    await expect(
      mergeProSource(makePro(), makeRoot([item('secret-one')]), new Set()),
    ).rejects.toThrow('already in the catalog')
    const pro = makePro()
    rmSync(join(pro, 'src/secret-one/LICENSE.txt'))
    await expect(mergeProSource(pro, makeRoot(), new Set())).rejects.toThrow('LICENSE.txt')
  })

  test('refuses a private source that lost a moved component', async () => {
    const root = makeRoot()
    const pro = makePro()
    await expect(mergeProSource(pro, root, new Set(['gone-one']))).rejects.toThrow('gone-one')
  })

  test('the public repository holds no new Pro component', async () => {
    expect(await findLeakedProSlugs()).toEqual([])
  })

  test('the database sync and the web build use the same pinned commit', () => {
    const pin = JSON.parse(readFileSync(resolve(import.meta.dir, '../pro-source.json'), 'utf8'))
    // Without a pinned commit a build would silently drop the moved components.
    expect(MOVED_PRO_SLUGS.size).toBeGreaterThan(0)
    expect(pin.commit).toMatch(/^[0-9a-f]{40}$/)
    for (const [file, last] of [
      ['cd.yml', 'vercel build --prod'],
      ['release.yml', 'bun run registry:sync'],
    ] as const) {
      const text = readFileSync(resolve(import.meta.dir, '../.github/workflows', file), 'utf8')
      const merge = text.indexOf('bun scripts/pro-source.ts merge .luva-pro')
      expect(merge).toBeGreaterThan(text.indexOf('secrets.LUVA_PRO_DEPLOY_KEY'))
      expect(text.indexOf(last)).toBeGreaterThan(merge)
      expect(text).toContain('pro-source.json')
    }
  })
})
