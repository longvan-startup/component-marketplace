import { describe, expect, test } from 'bun:test'
import { previousPageKey } from './previous-page'

const entry = (key: string, path: string) => ({ key, url: `https://luva.test${path}` })

describe('previousPageKey', () => {
  test('returns the page visited just before', () => {
    expect(previousPageKey([entry('a', '/'), entry('b', '/pricing'), entry('c', '/faq')], 2)).toBe(
      'b',
    )
  })

  test('skips anchor jumps and language changes on the same page', () => {
    const visits = [
      entry('a', '/pricing'),
      entry('b', '/legal#terms'),
      entry('c', '/legal#license'),
      entry('d', '/en/legal#license'),
    ]
    expect(previousPageKey(visits, 3)).toBe('a')
  })

  test('has nothing to return to when the visit started here', () => {
    expect(previousPageKey([entry('a', '/legal'), entry('b', '/legal#terms')], 1)).toBeNull()
    expect(previousPageKey([], -1)).toBeNull()
  })
})
