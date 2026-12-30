import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { TOKEN_ENV_VAR } from './args.js'

/** Files a project keeps secrets in, strongest first. shadcn reads them too. */
export const ENV_FILES = ['.env.local', '.env'] as const

const TOKEN_LINE = new RegExp(`^\\s*(?:export\\s+)?${TOKEN_ENV_VAR}\\s*=(.*)$`, 'm')

function unquote(raw: string): string {
  const value = raw.trim()
  const quoted = value.match(/^(["'])(.*?)\1/)
  if (quoted) return (quoted[2] ?? '').trim()
  return value.replace(/(^|\s)#.*$/, '').trim()
}

/** The token written in the project's env files, or undefined. */
export function readEnvFileToken(cwd: string): string | undefined {
  for (const name of ENV_FILES) {
    let content: string
    try {
      content = readFileSync(join(cwd, name), 'utf8')
    } catch {
      continue
    }
    const token = unquote(content.match(TOKEN_LINE)?.[1] ?? '')
    if (token) return token
  }
  return undefined
}
