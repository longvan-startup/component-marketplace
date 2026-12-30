import { spawnSync } from 'node:child_process'
import { type InitCommand, REGISTRY_NAMESPACE, TOKEN_ENV_VAR } from './args.js'
import { loadStoredToken } from './auth-store.js'
import { ensureLuvaRegistryConfig } from './config.js'
import { readEnvFileToken } from './env-file.js'

export interface InitDeps {
  cwd?: string
  env?: Record<string, string | undefined>
  credentialsPath?: string
  stdout?: (line: string) => void
  stderr?: (line: string) => void
}

/** True only when git says the file would be committed; no git or no repository is not that. */
function wouldBeCommitted(cwd: string, file: string): boolean {
  return spawnSync('git', ['check-ignore', '-q', file], { cwd, shell: false }).status === 1
}

/** The account page where tokens are made. The API lives under `/api` of the site. */
function tokenPage(registryUrl: string): string {
  return `${registryUrl.replace(/\/api$/, '')}/account/security`
}

/** Runs `luva-ui init`: adds the `@luva` registry and says how Pro installs sign in. */
export function runInitCommand(cmd: InitCommand, deps: InitDeps = {}): number {
  const cwd = deps.cwd ?? process.cwd()
  const env = deps.env ?? process.env
  const stdout = deps.stdout ?? ((line: string) => console.log(line))
  const stderr = deps.stderr ?? ((line: string) => console.error(line))

  const { changed, filePath } = ensureLuvaRegistryConfig(cwd, cmd.registryUrl)
  stdout(
    changed
      ? `Added the ${REGISTRY_NAMESPACE} registry to ${filePath}.`
      : `${REGISTRY_NAMESPACE} is already set up in ${filePath}.`,
  )
  stdout('\nFree components need no token:\n  npx luva-ui add stone-skip')

  const hasToken = Boolean(
    env[TOKEN_ENV_VAR]?.trim() ||
      readEnvFileToken(cwd) ||
      loadStoredToken(cmd.registryUrl, { credentialsPath: deps.credentialsPath }),
  )
  stdout(
    hasToken
      ? `\nPro components: a token is already set.\n  npx luva-ui add ${REGISTRY_NAMESPACE}/glass-bubble`
      : `\nPro components need a Pro membership and a personal access token:\n` +
          `  1. Create one at ${tokenPage(cmd.registryUrl)}\n` +
          `  2. Put it in .env.local: ${TOKEN_ENV_VAR}=<your-token>\n` +
          `  3. npx luva-ui add ${REGISTRY_NAMESPACE}/glass-bubble`,
  )

  if (wouldBeCommitted(cwd, '.env.local')) {
    stderr('\nWarning: git does not ignore .env.local. Add it to .gitignore before saving a token.')
  }
  return 0
}
