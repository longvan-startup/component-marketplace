import { describe, expect, test } from 'bun:test'
import { readFileSync } from 'node:fs'

const compose = readFileSync(new URL('./compose.yaml', import.meta.url), 'utf8')

describe('VPS compose host contract', () => {
  test('refuses to start when a production-required variable is missing', () => {
    for (const name of ['DATABASE_URL', 'BETTER_AUTH_SECRET', 'BETTER_AUTH_URL', 'CORS_ORIGINS']) {
      expect(compose).toContain(`\${${name}:?`)
    }
    expect(compose).toContain('API_IMAGE:?')
  })

  test('does not add a database service or a mutable image tag', () => {
    expect(compose).not.toMatch(/^ {2}postgres:/m)
    expect(compose).not.toContain('latest')
  })
})
