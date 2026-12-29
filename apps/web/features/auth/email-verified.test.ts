import { expect, test } from 'bun:test'
import { announceEmailVerified, waitForEmailVerified } from './email-verified'

const settle = () => new Promise((resolve) => setTimeout(resolve, 50))

test('a waiting tab hears the verification and answers', async () => {
  const events: string[] = []
  const stopWaiting = waitForEmailVerified(() => events.push('verified'))
  const stopAnnouncing = announceEmailVerified(() => events.push('heard'))
  await settle()
  expect(events).toEqual(['verified', 'heard'])
  stopWaiting()
  stopAnnouncing()
})

test('nobody answers when no tab is waiting', async () => {
  const events: string[] = []
  waitForEmailVerified(() => events.push('verified'))()
  const stop = announceEmailVerified(() => events.push('heard'))
  await settle()
  expect(events).toEqual([])
  stop()
})
