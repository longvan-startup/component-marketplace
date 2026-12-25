import { expect, test } from 'bun:test'

import { sample } from '../../effects/tracks'
import { buildLogoTracks, LOGO_CYCLE_S } from './logo-tracks'

const blocks = [0, 1, 2].map((i) => ({ x: i * 9, y: 18 - i * 9, width: 14, height: 14 }))
const letters = Array.from('Luva UI').map((_, i) => ({
  x: 40 + i * 11,
  y: 2,
  width: 11,
  height: 28,
}))
const tracks = buildLogoTracks('Luva UI', blocks, letters, 20)

test('everything is back at rest before the cycle repeats', () => {
  for (const block of tracks.blocks) {
    expect(sample(block.x, LOGO_CYCLE_S)).toBeCloseTo(0)
    expect(sample(block.y, LOGO_CYCLE_S)).toBeCloseTo(0)
    expect(sample(block.scaleY, LOGO_CYCLE_S)).toBeCloseTo(1)
    expect(sample(block.roll, LOGO_CYCLE_S)).toBeCloseTo(0)
  }
  for (const letter of tracks.letters) {
    expect(sample(letter.y, LOGO_CYCLE_S)).toBeCloseTo(0)
    expect(sample(letter.tint, LOGO_CYCLE_S)).toBeCloseTo(0)
  }
})

test('the top block lands on the first letter and presses it', () => {
  const landing = 0.18 + 0.34
  const block = tracks.blocks[2]
  const letter = tracks.letters[0]
  if (!block || !letter) throw new Error('missing tracks')
  expect(sample(block.x, landing)).toBeCloseTo(45.5 - 25)
  expect(sample(letter.scaleY, landing + 0.07)).toBeCloseTo(0.74)
  expect(sample(letter.color, landing)).toBe(2)
})
