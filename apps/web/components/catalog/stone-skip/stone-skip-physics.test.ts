import { expect, test } from 'bun:test'
import {
  clampStonePull,
  predictStonePath,
  STONE_SCENE,
  sampleStoneFlight,
  simulateStoneThrow,
} from './stone-skip-physics'

test('stone pull stays behind the launch point and within its reach', () => {
  const pull = clampStonePull({ x: 0, y: 300 })
  expect(pull.x).toBeLessThanOrEqual(STONE_SCENE.rest.x)
  expect(Math.hypot(pull.x - STONE_SCENE.rest.x, pull.y - STONE_SCENE.rest.y)).toBeCloseTo(82)
})

test('a throw reaches the water, produces bounded skips, and has a ripple tail', () => {
  const pull = { x: STONE_SCENE.rest.x - 58, y: STONE_SCENE.rest.y + 24 }
  const noSkips = simulateStoneThrow(pull, 100, 0)
  const withSkips = simulateStoneThrow(pull, 100, 3)

  expect(noSkips.impacts).toHaveLength(1)
  expect(withSkips.impacts.length).toBeGreaterThan(1)
  expect(withSkips.impacts.length).toBeLessThanOrEqual(4)
  expect(withSkips.frames.length).toBeGreaterThan(36)
  expect(withSkips.frames.every((frame) => Number.isFinite(frame.x + frame.y))).toBe(true)
  expect(sampleStoneFlight(withSkips.frames, 0)).toEqual({
    ...STONE_SCENE.rest,
    rotation: 0,
  })
  expect(sampleStoneFlight(withSkips.frames, 1)).toEqual(withSkips.frames.at(-1))
})

test('power and skip count are clamped to the component contract', () => {
  const pull = { x: STONE_SCENE.rest.x - 58, y: STONE_SCENE.rest.y + 24 }
  const bounded = simulateStoneThrow(pull, 900, 20)
  const expected = simulateStoneThrow(pull, 160, 4)

  expect(bounded).toEqual(expected)
})

test('a flight counts its skips and marks where it sank', () => {
  const pull = { x: STONE_SCENE.rest.x - 58, y: STONE_SCENE.rest.y + 24 }
  const flight = simulateStoneThrow(pull, 120, 3)

  expect(flight.skips).toBe(flight.impacts.filter((impact) => impact.bounce).length)
  expect(flight.impacts.at(-1)?.bounce).toBe(false)
  expect(simulateStoneThrow(pull, 120, 0).skips).toBe(0)
})

test('the aiming guide follows the same flight and stops where the stone sinks', () => {
  const pull = { x: STONE_SCENE.rest.x - 58, y: STONE_SCENE.rest.y + 24 }
  const guide = predictStonePath(pull, 120, 3)
  const flight = simulateStoneThrow(pull, 120, 3)

  expect(guide.impacts).toEqual(flight.impacts)
  expect(guide.points[0]).toEqual(STONE_SCENE.rest)
  const sink = flight.impacts.at(-1)
  expect(guide.points.every((point) => point.x <= (sink?.x ?? Infinity) + 1)).toBe(true)
})
