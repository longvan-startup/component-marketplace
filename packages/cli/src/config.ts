import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { REGISTRY_NAMESPACE, TOKEN_ENV_VAR } from './args.js'

export interface ComponentsJsonConfig {
  registries?: Record<string, unknown>
  [key: string]: unknown
}

export function buildLuvaRegistryEntry(registryUrl: string): {
  url: string
  headers: { Authorization: string }
} {
  const base = registryUrl.replace(/\/+$/, '')
  return {
    url: `${base}/r/{name}.json`,
    headers: {
      // Store only the env placeholder; never persist a raw token value to disk.
      Authorization: `Bearer \${${TOKEN_ENV_VAR}}`,
    },
  }
}

/**
 * Merges the `@luva` registry entry into an existing `components.json` object
 * without removing or modifying unrelated keys or other registries.
 */
export function mergeLuvaRegistryConfig(
  existing: ComponentsJsonConfig,
  registryUrl: string,
): { config: ComponentsJsonConfig; changed: boolean } {
  const desired = buildLuvaRegistryEntry(registryUrl)
  const existingRegistries =
    existing.registries && typeof existing.registries === 'object' ? existing.registries : {}
  const current = existingRegistries[REGISTRY_NAMESPACE]

  if (JSON.stringify(current) === JSON.stringify(desired)) {
    return { config: existing, changed: false }
  }

  return {
    config: {
      ...existing,
      registries: {
        ...existingRegistries,
        [REGISTRY_NAMESPACE]: desired,
      },
    },
    changed: true,
  }
}

/**
 * Ensures `components.json` in `cwd` contains the `@luva` registry placeholder entry.
 * It never creates the file: shadcn rejects one that has only `registries`.
 */
export function ensureLuvaRegistryConfig(
  cwd: string,
  registryUrl: string,
): {
  filePath: string
  changed: boolean
} {
  const filePath = join(cwd, 'components.json')
  if (!existsSync(filePath)) {
    throw new Error(
      `No components.json in ${cwd}. Set up shadcn in your project folder first, then try again:\n` +
        `  npx shadcn@latest init`,
    )
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(readFileSync(filePath, 'utf8'))
  } catch {
    throw new Error(`Could not parse ${filePath} as JSON. Fix it before running with --pro.`)
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Error(`Expected ${filePath} to contain a JSON object.`)
  }
  const existing = parsed as ComponentsJsonConfig

  const { config, changed } = mergeLuvaRegistryConfig(existing, registryUrl)
  if (changed) {
    writeFileSync(filePath, `${JSON.stringify(config, null, 2)}\n`, 'utf8')
  }
  return { filePath, changed }
}
