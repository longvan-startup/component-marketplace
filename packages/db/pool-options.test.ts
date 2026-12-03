import { describe, expect, test } from 'bun:test'
import { resolvePoolClientOptions } from './src/index'

describe('resolvePoolClientOptions', () => {
  test('leaves the driver default when the host does not set a pool size', () => {
    expect(resolvePoolClientOptions(undefined, {})).toEqual({})
  })

  test('passes max and idle timeout for a long-running host', () => {
    expect(resolvePoolClientOptions({ connectTimeout: 5, max: 10, idleTimeout: 20 }, {})).toEqual({
      connect_timeout: 5,
      max: 10,
      idle_timeout: 20,
    })
  })

  test('Vercel keeps a single connection even if the caller asks for more', () => {
    expect(resolvePoolClientOptions({ max: 10, idleTimeout: 20 }, { VERCEL: '1' })).toEqual({
      max: 1,
    })
  })
})
