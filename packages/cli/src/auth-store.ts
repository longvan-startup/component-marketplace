import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { homedir } from 'node:os'
import { dirname, join } from 'node:path'

export interface StoredTokenEntry {
  token: string
  expiresAt: string
}

interface CredentialsFile {
  tokens: Record<string, StoredTokenEntry>
}

export function resolveCredentialsPath(
  env: Record<string, string | undefined> = process.env,
): string {
  const configHome = env.XDG_CONFIG_HOME?.trim() || join(homedir(), '.config')
  return join(configHome, 'luva-ui', 'credentials.json')
}

function readCredentialsFile(filePath: string): CredentialsFile {
  if (!existsSync(filePath)) return { tokens: {} }
  try {
    const parsed = JSON.parse(readFileSync(filePath, 'utf8')) as Partial<CredentialsFile>
    if (
      parsed &&
      typeof parsed === 'object' &&
      parsed.tokens &&
      typeof parsed.tokens === 'object'
    ) {
      return { tokens: parsed.tokens }
    }
  } catch {
    // Treat corrupted credentials file as empty so the user can log in again cleanly.
  }
  return { tokens: {} }
}

function writeCredentialsFile(filePath: string, data: CredentialsFile): void {
  const dir = dirname(filePath)
  mkdirSync(dir, { recursive: true, mode: 0o700 })
  writeFileSync(filePath, `${JSON.stringify(data, null, 2)}\n`, { encoding: 'utf8', mode: 0o600 })
  try {
    chmodSync(dir, 0o700)
    chmodSync(filePath, 0o600)
  } catch {
    // Best-effort POSIX permission hardening (ignored on filesystems without chmod semantics).
  }
}

function normalizeKey(registryUrl: string): string {
  return registryUrl.replace(/\/+$/, '')
}

export function saveStoredToken(
  registryUrl: string,
  token: string,
  expiresInSeconds: number,
  options: { credentialsPath?: string; now?: () => number } = {},
): string {
  const filePath = options.credentialsPath ?? resolveCredentialsPath()
  const nowMs = options.now ? options.now() : Date.now()
  const expiresAt = new Date(nowMs + expiresInSeconds * 1000).toISOString()
  const data = readCredentialsFile(filePath)
  data.tokens[normalizeKey(registryUrl)] = { token, expiresAt }
  writeCredentialsFile(filePath, data)
  return filePath
}

export function loadStoredToken(
  registryUrl: string,
  options: { credentialsPath?: string; now?: () => number } = {},
): string | null {
  const filePath = options.credentialsPath ?? resolveCredentialsPath()
  const data = readCredentialsFile(filePath)
  const entry = data.tokens[normalizeKey(registryUrl)]
  if (!entry || typeof entry.token !== 'string' || entry.token.length === 0) return null
  const nowMs = options.now ? options.now() : Date.now()
  if (entry.expiresAt && Date.parse(entry.expiresAt) <= nowMs) return null
  return entry.token
}

export function deleteStoredToken(
  registryUrl: string,
  options: { credentialsPath?: string } = {},
): boolean {
  const filePath = options.credentialsPath ?? resolveCredentialsPath()
  const data = readCredentialsFile(filePath)
  const key = normalizeKey(registryUrl)
  if (!(key in data.tokens)) return false
  delete data.tokens[key]
  writeCredentialsFile(filePath, data)
  return true
}
