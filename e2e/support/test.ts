import { randomInt } from 'node:crypto'
import { test as base } from '@playwright/test'

/**
 * Every test gets its own client address. The API allows 30 sign-in requests a
 * minute per address, so tests that share one would fail each other.
 */
export const test = base.extend({
  // biome-ignore lint/correctness/noEmptyPattern: Playwright requires the destructured argument.
  extraHTTPHeaders: async ({}, use) => {
    await use({ 'x-forwarded-for': `10.${randomInt(256)}.${randomInt(256)}.${randomInt(256)}` })
  },
})
