import { expect, test } from 'bun:test'
import { fitWithin } from './picture-file'

test('a picture shrinks to fit, keeps its shape and never grows', () => {
  expect(fitWithin({ width: 4000, height: 3000 }, 1920)).toEqual({ width: 1920, height: 1440 })
  expect(fitWithin({ width: 3000, height: 4000 }, 1920)).toEqual({ width: 1440, height: 1920 })
  expect(fitWithin({ width: 300, height: 200 }, 1920)).toEqual({ width: 300, height: 200 })
  expect(fitWithin({ width: 9000, height: 1 }, 900)).toEqual({ width: 900, height: 1 })
})
