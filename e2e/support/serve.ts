#!/usr/bin/env bun
/**
 * Starts the built API and web app on a fresh database, behind one address.
 * Playwright runs this (see playwright.config.ts); build the web app first.
 *
 * The database `marketplace_e2e` is dropped and recreated on every run, so this
 * refuses to use a server that is not on this machine.
 */
import { closeSync, mkdirSync, openSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { createDbHandle } from '@marketplace/db'
import { API_LOG, API_PORT, BASE_URL, GATEWAY_PORT, ROOT_DIR, WEB_PORT } from './stack'

const DATABASE = 'marketplace_e2e'
const LOCAL_HOSTS = new Set(['localhost', '127.0.0.1', '[::1]'])

function databaseUrl(): string {
  const source = process.env.TEST_DATABASE_URL
  if (!source) throw new Error('TEST_DATABASE_URL is required for the browser tests')
  const url = new URL(source)
  if (!LOCAL_HOSTS.has(url.hostname)) throw new Error('Browser tests only run on a local database')
  url.pathname = `/${DATABASE}`
  return url.toString()
}

async function recreateDatabase(): Promise<void> {
  const admin = createDbHandle(process.env.TEST_DATABASE_URL ?? '')
  try {
    await admin.db.execute(`DROP DATABASE IF EXISTS ${DATABASE} WITH (FORCE)`)
    await admin.db.execute(`CREATE DATABASE ${DATABASE}`)
  } finally {
    await admin.close()
  }
}

const url = databaseUrl()
await recreateDatabase()
const migrate = Bun.spawnSync(['bun', 'run', '--cwd', 'packages/db', 'db:migrate'], {
  cwd: ROOT_DIR,
  env: { ...process.env, DATABASE_URL: url },
})
if (!migrate.success) throw new Error(`Migration failed:\n${migrate.stdout}${migrate.stderr}`)

mkdirSync(dirname(API_LOG), { recursive: true })
const apiLog = openSync(API_LOG, 'w')

const api = Bun.spawn(['bun', 'dist/index.js'], {
  cwd: join(ROOT_DIR, 'apps/api'),
  env: {
    ...process.env,
    NODE_ENV: 'development',
    // Mounts the API under /api too, as the Vercel deployment does.
    VERCEL: '1',
    PORT: String(API_PORT),
    DATABASE_URL: url,
    REDIS_URL: '',
    // The gateway below passes on the address that support/test.ts gives each test.
    TRUST_PROXY_HOPS: '1',
    BETTER_AUTH_URL: BASE_URL,
    BETTER_AUTH_SECRET: 'e2e-only-secret-do-not-use-anywhere-else',
  },
  stdout: apiLog,
  stderr: apiLog,
})
const web = Bun.spawn(['bun', 'run', 'next', 'start', '--port', String(WEB_PORT)], {
  cwd: join(ROOT_DIR, 'apps/web'),
  env: {
    ...process.env,
    NODE_ENV: 'production',
    API_MODE: 'live',
    API_URL_INTERNAL: `http://127.0.0.1:${API_PORT}`,
  },
  stdout: 'inherit',
  stderr: 'inherit',
})

function stop(code: number): void {
  api.kill()
  web.kill()
  closeSync(apiLog)
  process.exit(code)
}
process.on('SIGTERM', () => stop(0))
process.on('SIGINT', () => stop(0))
void Promise.race([api.exited, web.exited]).then((code) => {
  console.error(`[e2e] a server stopped with code ${code}; API log: ${API_LOG}`)
  stop(1)
})

/** Same split as the rewrites in vercel.json. */
async function forward(request: Request): Promise<Response> {
  const { pathname, search } = new URL(request.url)
  const port = pathname.startsWith('/api/') ? API_PORT : WEB_PORT
  try {
    return await fetch(`http://127.0.0.1:${port}${pathname}${search}`, {
      method: request.method,
      headers: request.headers,
      body: request.body,
      redirect: 'manual',
      decompress: false,
    })
  } catch {
    return new Response('Upstream is not ready', { status: 502 })
  }
}

Bun.serve({ port: GATEWAY_PORT, idleTimeout: 60, fetch: forward })
