export const DEFAULT_REGISTRY_URL = 'https://component-marketplace-theta.vercel.app/api'
export const REGISTRY_NAMESPACE = '@luva'
export const TOKEN_ENV_VAR = 'LUVA_TOKEN'

const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const MAX_SLUG_LENGTH = 80
const SEMVER_REGEX = /^\d+\.\d+\.\d+$/

export interface AddCommand {
  kind: 'add'
  slug: string
  version?: string
  pro: boolean
  yes: boolean
  registryUrl: string
}

export interface LoginCommand {
  kind: 'login'
  registryUrl: string
}

export interface LogoutCommand {
  kind: 'logout'
  registryUrl: string
}

export type ParsedCommand =
  { kind: 'help' } | { kind: 'version' } | AddCommand | LoginCommand | LogoutCommand

export class CliUsageError extends Error {
  constructor(message: string) {
    super(message)
    this.name = 'CliUsageError'
  }
}

export function validateSlug(slug: string): string {
  if (!slug || slug.length > MAX_SLUG_LENGTH || !SLUG_REGEX.test(slug)) {
    throw new CliUsageError(
      `Invalid component slug "${slug}". Expected kebab-case (lowercase letters, digits, hyphens, max ${MAX_SLUG_LENGTH} chars).`,
    )
  }
  return slug
}

export function validateVersion(version: string): string {
  if (!SEMVER_REGEX.test(version)) {
    throw new CliUsageError(`Invalid version "${version}". Expected semantic version x.y.z.`)
  }
  return version
}

export function validateRegistryUrl(raw: string): string {
  let parsed: URL
  try {
    parsed = new URL(raw)
  } catch {
    throw new CliUsageError(`Invalid --registry-url "${raw}".`)
  }
  const isLocalHttp =
    parsed.protocol === 'http:' &&
    (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1')
  if (parsed.protocol !== 'https:' && !isLocalHttp) {
    throw new CliUsageError(
      'Invalid --registry-url protocol. Use https:// (or http://localhost / http://127.0.0.1 for local development).',
    )
  }
  return raw.replace(/\/+$/, '')
}

function parseTarget(rawTarget: string): { slug: string; version?: string; impliedPro: boolean } {
  let target = rawTarget.trim()
  let impliedPro = false

  if (target.startsWith(`${REGISTRY_NAMESPACE}/`)) {
    impliedPro = true
    target = target.slice(`${REGISTRY_NAMESPACE}/`.length)
  }

  const atIndex = target.indexOf('@')
  if (atIndex !== -1) {
    const slugPart = target.slice(0, atIndex)
    const versionPart = target.slice(atIndex + 1)
    if (!versionPart) {
      throw new CliUsageError(`Missing version after "@" in "${rawTarget}".`)
    }
    return {
      slug: validateSlug(slugPart),
      version: validateVersion(versionPart),
      impliedPro,
    }
  }

  return { slug: validateSlug(target), impliedPro }
}

/** Parses CLI arguments without executing any shell commands. */
export function parseCliArgs(
  argv: readonly string[],
  env: Record<string, string | undefined> = {},
): ParsedCommand {
  if (argv.length === 0 || argv[0] === '-h' || argv[0] === '--help' || argv[0] === 'help') {
    return { kind: 'help' }
  }
  if (argv[0] === '-v' || argv[0] === '--version') {
    return { kind: 'version' }
  }

  const subcommand = argv[0]
  if (subcommand === 'login' || subcommand === 'logout') {
    let registryUrl = env.LUVA_REGISTRY_URL ?? DEFAULT_REGISTRY_URL
    for (let i = 1; i < argv.length; i += 1) {
      const arg = argv[i]
      if (arg === '-h' || arg === '--help') return { kind: 'help' }
      if (arg === '--registry-url') {
        const next = argv[i + 1]
        if (!next) throw new CliUsageError('Missing value for --registry-url.')
        registryUrl = next
        i += 1
        continue
      }
      if (arg.startsWith('--registry-url=')) {
        registryUrl = arg.slice('--registry-url='.length)
        continue
      }
      throw new CliUsageError(`Unknown flag "${arg}".`)
    }
    return { kind: subcommand, registryUrl: validateRegistryUrl(registryUrl) }
  }

  if (subcommand !== 'add') {
    throw new CliUsageError(`Unknown command "${subcommand}". Run "luva-ui --help" for usage.`)
  }

  let rawTarget: string | undefined
  let pro = false
  let yes = false
  let registryUrl = env.LUVA_REGISTRY_URL ?? DEFAULT_REGISTRY_URL

  for (let i = 1; i < argv.length; i += 1) {
    const arg = argv[i]
    if (arg === '-h' || arg === '--help') return { kind: 'help' }
    if (arg === '--pro') {
      pro = true
      continue
    }
    if (arg === '-y' || arg === '--yes') {
      yes = true
      continue
    }
    if (arg === '--registry-url') {
      const next = argv[i + 1]
      if (!next) throw new CliUsageError('Missing value for --registry-url.')
      registryUrl = next
      i += 1
      continue
    }
    if (arg.startsWith('--registry-url=')) {
      registryUrl = arg.slice('--registry-url='.length)
      continue
    }
    if (arg.startsWith('-')) {
      throw new CliUsageError(`Unknown flag "${arg}".`)
    }
    if (rawTarget !== undefined) {
      throw new CliUsageError(`Unexpected argument "${arg}". Only one component is supported.`)
    }
    rawTarget = arg
  }

  if (!rawTarget) {
    throw new CliUsageError('Missing component slug. Usage: luva-ui add <slug>[@version]')
  }

  const target = parseTarget(rawTarget)
  return {
    kind: 'add',
    slug: target.slug,
    ...(target.version !== undefined ? { version: target.version } : {}),
    pro: pro || target.impliedPro,
    yes,
    registryUrl: validateRegistryUrl(registryUrl),
  }
}

export const HELP_TEXT = `Usage:
  luva-ui add <slug>[@version] [options]
  luva-ui login [--registry-url <url>]
  luva-ui logout [--registry-url <url>]

Options:
  --pro                  Install via @luva registry using \${${TOKEN_ENV_VAR}}
  --registry-url <url>   Override API base URL (default: ${DEFAULT_REGISTRY_URL})
  -y, --yes              Skip confirmation prompts in shadcn CLI
  -h, --help             Show this help message
  -v, --version          Show CLI version

Examples:
  npx luva-ui login
  npx luva-ui add stone-skip
  npx luva-ui add stacked-bars@1.0.0
  npx luva-ui add @luva/glass-bubble
`
