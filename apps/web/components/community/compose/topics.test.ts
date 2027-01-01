import { describe, expect, test } from 'bun:test'
import { composeTopic } from './topics'

describe('composeTopic', () => {
  test('keeps a topic people can post in', () => {
    expect(composeTopic('ideas')).toBe('ideas')
  })

  test('drops announcements, the "all" filter and anything unknown', () => {
    expect(composeTopic('announcements')).toBeUndefined()
    expect(composeTopic('all')).toBeUndefined()
    expect(composeTopic(undefined)).toBeUndefined()
  })
})
