import { spawnSync } from 'node:child_process'
import { type AddCommand, REGISTRY_NAMESPACE, TOKEN_ENV_VAR } from './args.js'
import { ensureLuvaRegistryConfig } from './config.js'

export interface RunDeps {
  cwd?: string
  env?: Record<string, string | undefined>
  stdout?: (line: string) => void
  stderr?: (line: string) => void
  spawn?: (command: string, args: string[], cwd: string) => { status: number | null; error?: Error }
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

function defaultSpawn(
  command: string,
  args: string[],
  cwd: string,
): { status: number | null; error?: Error } {
  const result = spawnSync(command, args, {
    cwd,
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

  if (cmd.pro) {
    const token = env[TOKEN_ENV_VAR]?.trim()
    if (!token) {
      stderr(
        `Missing ${TOKEN_ENV_VAR} environment variable required for Pro components.\n` +
          `Export a valid Personal Access Token and retry:\n` +
          `  export ${TOKEN_ENV_VAR}="<your-token>"\n` +
          `  npx luva-ui add ${REGISTRY_NAMESPACE}/${cmd.slug}`,
      )
      return 1
    }

    const { changed, filePath } = ensureLuvaRegistryConfig(cwd, cmd.registryUrl)
    if (changed) {
      stdout(`Configured ${REGISTRY_NAMESPACE} registry placeholder in ${filePath}.`)
    }
  }

  const args = buildShadcnArgs(cmd)
  const result = spawn('npx', args, cwd)
  if (result.error) {
    stderr(`Failed to run npx shadcn@latest: ${result.error.message}`)
    return 1
  }
  const code = result.status ?? 1
  if (code !== 0 && cmd.pro) {
    stderr(
      `If the registry returned 401/403, verify your ${TOKEN_ENV_VAR} is valid and your Pro membership is active.`,
    )
  }
  return code
}
