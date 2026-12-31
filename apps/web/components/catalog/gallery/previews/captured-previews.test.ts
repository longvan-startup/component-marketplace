import { describe, expect, test } from 'bun:test'
import { readdirSync } from 'node:fs'
import { resolve } from 'node:path'
import { capturedPreview } from './captured-previews'

const PREVIEWS_DIR = resolve(import.meta.dir, '../../../../public/previews')

describe('capturedPreview', () => {
  test('uses every capture in public/previews, also for Pro components kept in luva-pro', () => {
    const slugs = readdirSync(PREVIEWS_DIR)
      .filter((file) => file.endsWith('.webp'))
      .map((file) => file.replace(/\.webp$/, ''))
    expect(slugs.length).toBeGreaterThan(0)
    expect(slugs.filter((slug) => !capturedPreview(slug))).toEqual([])
  })

  test('has no capture for a component that was never captured', () => {
    expect(capturedPreview('custom-admin-draft')).toBeNull()
  })
})
