import { describe, expect, test } from 'bun:test'
import { advanceMeteor, meteorAlpha, nextMeteorDelay, spawnMeteor } from './meteor-model'

const middle = () => 0.5

describe('meteor model', () => {
  test('a meteor falls toward the bottom left and burns out', () => {
    const meteor = spawnMeteor(400, 600, middle)
    expect(meteor.vx).toBeLessThan(0)
    expect(meteor.vy).toBeGreaterThan(0)
    const moved = advanceMeteor(meteor, 0.3)
    expect(moved?.x).toBeLessThan(meteor.x)
    expect(moved?.y).toBeGreaterThan(meteor.y)
    expect(advanceMeteor(meteor, meteor.life)).toBeNull()
  })

  test('a meteor lights up fast and fades slowly', () => {
    const meteor = spawnMeteor(400, 600, middle)
    const at = (share: number) => meteorAlpha({ ...meteor, age: meteor.life * share })
    expect(at(0)).toBe(0)
    expect(at(0.2)).toBeCloseTo(1)
    expect(at(0.6)).toBeCloseTo(0.5)
    expect(at(0.99)).toBeLessThan(0.05)
  })

  test('meteors are rare: several seconds apart', () => {
    expect(nextMeteorDelay(() => 0)).toBeGreaterThanOrEqual(3.5)
    expect(nextMeteorDelay(() => 0.999)).toBeLessThan(8.1)
  })
})
