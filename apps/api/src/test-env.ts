import { type ApiEnv, parseApiEnv } from './env'

/** Builds a full typed ApiEnv for tests without duplicating default fields. */
export function makeTestEnv(overrides: Partial<ApiEnv> = {}): ApiEnv {
  return {
    ...parseApiEnv({ NODE_ENV: 'test' }),
    ...overrides,
  }
}
