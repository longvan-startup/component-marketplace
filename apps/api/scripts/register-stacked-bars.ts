import { createDbHandle } from '@marketplace/db'
import { registerStackedBars } from '../src/catalog/registry-releases/register-stacked-bars'

const databaseUrl = process.env.STACKED_BARS_DEV_DATABASE_URL
const allowedHosts = new Set(['localhost', '127.0.0.1', '[::1]'])

function isLocalPostgres(raw: string) {
  try {
    const url = new URL(raw)
    return ['postgres:', 'postgresql:'].includes(url.protocol) && allowedHosts.has(url.hostname)
  } catch {
    return false
  }
}

if (process.env.NODE_ENV === 'production' || !databaseUrl || !isLocalPostgres(databaseUrl)) {
  console.error('Set STACKED_BARS_DEV_DATABASE_URL to a local development PostgreSQL database.')
  process.exit(1)
}

const handle = createDbHandle(databaseUrl, { connectTimeout: 5 })
try {
  const result = await registerStackedBars(handle.db)
  console.log(`Stacked Bars ${result.version} registered.`)
} catch (error) {
  console.error(error instanceof Error ? error.message : 'Stacked Bars registry setup failed.')
  process.exitCode = 1
} finally {
  await handle.close()
}
