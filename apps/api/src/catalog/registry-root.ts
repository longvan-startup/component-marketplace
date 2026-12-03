import { existsSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

export interface RegistryRootInput {
  /** Unbundled runs pass the real module URL. A CJS bundle inlines the build path, which is absent at runtime. */
  moduleUrl?: string
  cwd: string
  argv1?: string
  vercel?: boolean
}

/**
 * First directory that exists wins. The executed bundle's sibling `registry`
 * covers Docker (`apps/api/dist/registry`). `cwd/registry` covers Vercel,
 * where the function entry and `includeFiles` share `/var/task`.
 */
export function resolveRegistryRoot(input: RegistryRootInput): string {
  const candidates: string[] = []
  if (input.argv1) {
    const scriptDirectory = dirname(resolve(input.cwd, input.argv1))
    candidates.push(resolve(scriptDirectory, 'registry'))
  }
  if (input.moduleUrl) {
    const moduleDirectory = dirname(fileURLToPath(input.moduleUrl))
    candidates.push(resolve(moduleDirectory, 'registry'), resolve(moduleDirectory, '../registry'))
  }
  candidates.push(
    resolve(input.cwd, 'registry'),
    resolve(input.cwd, 'dist/registry'),
    resolve(input.cwd, 'apps/api/dist/registry'),
    resolve(input.cwd, 'apps/api/registry'),
  )
  if (input.vercel) candidates.push('/var/task/registry')
  return candidates.find((candidate) => existsSync(candidate)) ?? candidates[0] ?? input.cwd
}
