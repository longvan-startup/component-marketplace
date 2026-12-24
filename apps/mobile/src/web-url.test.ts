import { describe, expect, test } from 'bun:test'
import { DEFAULT_WEB_BASE_URL, resolveWebBaseUrl } from './web-url'

describe('resolveWebBaseUrl', () => {
  test('falls back to the live site', () => {
    expect(resolveWebBaseUrl(undefined)).toBe(DEFAULT_WEB_BASE_URL)
    expect(resolveWebBaseUrl('')).toBe(DEFAULT_WEB_BASE_URL)
  })

  test('keeps only the origin and rejects other protocols', () => {
    expect(resolveWebBaseUrl('http://10.0.2.2:3000/vi')).toBe('http://10.0.2.2:3000')
    expect(() => resolveWebBaseUrl('file:///etc/hosts')).toThrow()
  })
})
