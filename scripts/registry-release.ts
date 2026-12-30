import { createHash } from 'node:crypto'
import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises'
import { join, resolve } from 'node:path'
import {
  type RegistryManifestItem,
  registryManifestSchema,
  releaseSnapshotSchema,
} from '@marketplace/registry'

const ALLOWED_BUILTINS = new Set([
  'react',
  'react-dom',
  'react/jsx-runtime',
  'react/jsx-dev-runtime',
])
const transpiler = new Bun.Transpiler({ loader: 'tsx' })

/** Normalizes CRLF line endings to LF so SHA-256 checksums match across OSes. */
export function toLf(input: string): string {
  return input.replace(/\r\n/g, '\n')
}

export function sha256Hex(content: string | Uint8Array): string {
  const bytes = typeof content === 'string' ? Buffer.from(content, 'utf8') : content
  return createHash('sha256').update(bytes).digest('hex')
}

/** Rewrites `../_shared/<helper>` imports to `@/lib/luva/<helper>` and verifies registryDependencies. */
export function rewriteSharedImports(source: string, registryDeps: readonly string[]): string {
  const imports = transpiler.scanImports(source)
  let next = source
  for (const imp of imports) {
    if (!imp.path.startsWith('../_shared/')) continue
    const helper = imp.path.slice('../_shared/'.length)
    const expectedDep = `@luva/${helper}`
    if (!registryDeps.includes(expectedDep)) {
      throw new Error(`Missing registryDependency "${expectedDep}" for import "${imp.path}"`)
    }
    next = next
      .replaceAll(`'${imp.path}'`, `'@/lib/luva/${helper}'`)
      .replaceAll(`"${imp.path}"`, `"@/lib/luva/${helper}"`)
  }
  return next
}

/** Rejects external package imports that are not declared in manifest `dependencies`. */
export function assertDeclaredDependencies(
  source: string,
  declaredDeps: readonly string[],
  filePath: string,
): void {
  const imports = transpiler.scanImports(source)
  for (const imp of imports) {
    if (imp.path.startsWith('./') || imp.path.startsWith('../') || imp.path.startsWith('@/')) {
      continue
    }
    if (ALLOWED_BUILTINS.has(imp.path) || imp.path.startsWith('node:')) continue
    const pkgName = imp.path.startsWith('@')
      ? imp.path.split('/').slice(0, 2).join('/')
      : (imp.path.split('/')[0] ?? imp.path)
    if (!declaredDeps.includes(pkgName)) {
      throw new Error(`Undeclared dependency "${pkgName}" in ${filePath}`)
    }
  }
}

/** Excludes web-only metadata and test files from immutable API release snapshots. */
export function isPackagedReleaseFile(name: string): boolean {
  return name !== 'meta.json' && !name.includes('.test.')
}

/** Copies the declared shared helpers next to the releases, where the API reads them at install time. */
async function copySharedHelpers(registryDeps: readonly string[], root: string): Promise<void> {
  const outDir = resolve(root, 'apps/api/registry/_shared')
  await mkdir(outDir, { recursive: true })
  for (const dep of registryDeps) {
    if (!dep.startsWith('@luva/')) continue
    const name = `${dep.slice('@luva/'.length)}.ts`
    const source = await readFile(resolve(root, 'packages/registry/src/_shared', name), 'utf8')
    await writeFile(join(outDir, name), toLf(source), 'utf8')
  }
}

/** Reads the files of one component exactly as a release packages them. */
export async function readPackagedFiles(
  item: RegistryManifestItem,
  root = process.cwd(),
): Promise<Map<string, string>> {
  const srcDir = resolve(root, 'packages/registry/src', item.slug)
  const files = new Map<string, string>()
  for (const name of (await readdir(srcDir)).filter(isPackagedReleaseFile).sort()) {
    let content = toLf(await readFile(join(srcDir, name), 'utf8'))
    if (name.endsWith('.ts') || name.endsWith('.tsx')) {
      content = rewriteSharedImports(content, item.registryDependencies)
      assertDeclaredDependencies(content, item.dependencies, `${item.slug}/${name}`)
    }
    files.set(name, content)
  }
  return files
}

/** Packages a standalone release snapshot from packages/registry/src/<slug> into apps/api/registry. */
export async function releaseComponent(slug: string, version: string, root = process.cwd()) {
  const rawManifest = JSON.parse(
    await readFile(resolve(root, 'packages/registry/registry.json'), 'utf8'),
  )
  const items = registryManifestSchema.parse(rawManifest)
  const item = items.find((entry) => entry.slug === slug)
  if (!item) throw new Error(`Slug "${slug}" not found in packages/registry/registry.json`)

  const outDir = resolve(root, 'apps/api/registry', slug, version)
  await mkdir(outDir, { recursive: true })

  const releaseFiles: { path: string; checksumSha256: string }[] = []
  for (const [name, content] of await readPackagedFiles(item, root)) {
    await writeFile(join(outDir, name), content, 'utf8')
    releaseFiles.push({ path: name, checksumSha256: sha256Hex(content) })
  }

  const buildResult = await Bun.build({
    entrypoints: [join(outDir, item.entry)],
    target: 'browser',
    external: ['react', 'react-dom', 'react/jsx-runtime', '@/lib/*', ...item.dependencies],
  })
  if (!buildResult.success) {
    await rm(outDir, { recursive: true, force: true })
    const logs = buildResult.logs.map((entry) => entry.message).join('; ')
    throw new Error(`Bun.build failed for ${slug}@${version}: ${logs}`)
  }

  await copySharedHelpers(item.registryDependencies, root)
  const snapshot = releaseSnapshotSchema.parse({
    slug,
    version,
    dependencies: item.dependencies,
    registryDependencies: item.registryDependencies,
    files: releaseFiles,
  })
  await writeFile(join(outDir, 'release.json'), `${JSON.stringify(snapshot, null, 2)}\n`, 'utf8')
  return snapshot
}

if (import.meta.main) {
  const [slug, version] = process.argv.slice(2)
  if (!slug || !version) {
    console.error('Usage: bun scripts/registry-release.ts <slug> <version>')
    process.exit(1)
  }
  const snapshot = await releaseComponent(slug, version)
  console.log(
    `PASS: Released ${snapshot.slug}@${snapshot.version} (${snapshot.files.length} files)`,
  )
}
