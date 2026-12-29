import { describe, expect, test } from 'bun:test'
import { computeCoverTilt, DEFAULT_MANGA_VOLUMES, toggleBookmarkId } from './shelf-logic'

describe('manga-volume-shelf helpers', () => {
  test('computes centered zero tilt and bounded edge tilt', () => {
    expect(computeCoverTilt(0.5, 0.5, 12)).toEqual({ rotateX: 0, rotateY: 0 })
    const edge = computeCoverTilt(1.5, -0.5, 12)
    expect(edge.rotateY).toBe(12)
    expect(edge.rotateX).toBeGreaterThan(0)
  })

  test('toggles bookmarked volume ids cleanly', () => {
    const base = DEFAULT_MANGA_VOLUMES.filter((v) => v.bookmarked).map((v) => v.id)
    expect(base).toContain('star-hunter')
    expect(toggleBookmarkId(base, 'star-hunter')).not.toContain('star-hunter')
    expect(toggleBookmarkId(base, 'iron-storm')).toContain('iron-storm')
  })
})
