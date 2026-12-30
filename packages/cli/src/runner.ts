import { spawnSync } from 'node:child_process'
import { basename, dirname, join } from 'node:path'
import { type AddCommand, REGISTRY_NAMESPACE, TOKEN_ENV_VAR } from './args.js'
import { loadStoredToken } from './auth-store.js'
import { ensureLuvaRegistryConfig } from './config.js'
import { readEnvFileToken } from './env-file.js'

export interface RunDeps {
  cwd?: string
  env?: Record<string, string | undefined>
  credentialsPath?: string
  stdout?: (line: string) => void
  stderr?: (line: string) => void
  spawn?: (
    command: string,
    args: string[],
    cwd: string,
    childEnv: Record<string, string | undefined>,
  ) => { status: number | null; error?: Error }
}

/** Builds the argument vector passed to `npx` (no shell string concatenation). */
export function buildShadcnArgs(cmd: AddCommand): string[] {
  const args = ['shadcn@latest', 'add']
  if (cmd.yes) args.push('--yes')

  if (cmd.pro) {
    args.push(`${REGISTRY_NAMESPACE}/${cmd.slug}`)
    return args
  }

  const query = cmd.version ? `?version=${encodeURIComponent(cmd.version)}` : ''
  args.push(`${cmd.registryUrl}/r/${cmd.slug}.json${query}`)
  return args
}

/**
 * Where `npx` lives. On Windows it is `npx.cmd`, which cannot be started without
 * a shell, so Node runs npm's own `npx-cli.js` there instead.
 */
export function resolveNpx(
  args: string[],
  platform: string = process.platform,
  env: Record<string, string | undefined> = process.env,
  nodePath: string = process.execPath,
): { command: string; args: string[] } {
  if (platform !== 'win32') return { command: 'npx', args }
  // npm sets `npm_execpath` for what it runs; other package managers set their own binary.
  const fromNpm = env.npm_execpath
  const npmBin =
    fromNpm && /^np[mx]-cli\.js$/.test(basename(fromNpm))
      ? dirname(fromNpm)
      : join(dirname(nodePath), 'node_modules', 'npm', 'bin')
  return { command: nodePath, args: [join(npmBin, 'npx-cli.js'), ...args] }
}

function defaultSpawn(
  _command: string,
  args: string[],
  cwd: string,
  childEnv: Record<string, string | undefined>,
): { status: number | null; error?: Error } {
  const npx = resolveNpx(args, process.platform, childEnv)
  const result = spawnSync(npx.command, npx.args, {
    cwd,
    env: childEnv,
    stdio: 'inherit',
    shell: false,
  })
  return { status: result.status, error: result.error }
}

/** Runs `luva-ui add` by delegating installation to `npx shadcn@latest add`. */
export function runAddCommand(cmd: AddCommand, deps: RunDeps = {}): number {
  const cwd = deps.cwd ?? process.cwd()
  const env = deps.env ?? process.env
  const stdout = deps.stdout ?? ((line: string) => console.log(line))
  const stderr = deps.stderr ?? ((line: string) => console.error(line))
  const spawn = deps.spawn ?? defaultSpawn
  let childEnv: Record<string, string | undefined> = env

  if (cmd.pro) {
    const projectToken = env[TOKEN_ENV_VAR]?.trim() || readEnvFileToken(cwd)
    const token =
      projectToken || loadStoredToken(cmd.registryUrl, { credentialsPath: deps.credentialsPath })
    if (!token) {
      stderr(
        `Missing ${TOKEN_ENV_VAR} (environment, .env.local or .env) and no saved login found for ${cmd.registryUrl}.\n` +
          `Authenticate first or export a Personal Access Token:\n` +
          `  npx luva-ui login\n` +
          `  # or: export ${TOKEN_ENV_VAR}="<your-token>"`,
      )
      return 1
    }
    if (!env[TOKEN_ENV_VAR]?.trim()) {
      childEnv = { ...env, [TOKEN_ENV_VAR]: token }
    }

    const { changed, filePath } = ensureLuvaRegistryConfig(cwd, cmd.registryUrl)
    if (changed) {
      stdout(`Configured ${REGISTRY_NAMESPACE} registry placeholder in ${filePath}.`)
    }
  }

  const args = buildShadcnArgs(cmd)
  const result = spawn('npx', args, cwd, childEnv)
  if (result.error) {
    stderr(`Failed to run npx shadcn@latest: ${result.error.message}`)
    return 1
  }
  const code = result.status ?? 1
  if (code !== 0) {
    stderr(
      cmd.pro
        ? `If the registry returned 401/403, verify your ${TOKEN_ENV_VAR} is valid and your Pro membership is active.`
        : `If "${cmd.slug}" is a Pro component, log in and add it by its full name:\n` +
            `  npx luva-ui login\n` +
            `  npx luva-ui add ${REGISTRY_NAMESPACE}/${cmd.slug}`,
    )
  }
  return code
}
