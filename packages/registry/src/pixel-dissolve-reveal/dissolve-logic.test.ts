import { describe, expect, test } from 'bun:test'
import {
  computeBrushBlockSize,
  computeDissolveBlockSize,
  DEFAULT_PIXEL_SLIDES,
  DEFAULT_PIXEL_SLIDES_VI,
} from './dissolve-logic'

describe('pixel-dissolve-reveal math', () => {
  test('resolves sharp at endpoints and peaks in mosaic block size at midpoint', () => {
    expect(computeDissolveBlockSize(0, 20)).toBe(1)
    expect(computeDissolveBlockSize(1, 20)).toBe(1)
    expect(computeDissolveBlockSize(0.5, 20)).toBe(20)
    expect(computeDissolveBlockSize(0.25, 20)).toBeGreaterThan(4)
  })

  test('quantizes brush intensity into crisp pixel steps and stays sharp outside radius', () => {
    expect(computeBrushBlockSize(1, 20)).toBe(1)
    expect(computeBrushBlockSize(0, 20)).toBeGreaterThanOrEqual(18)
  })

  test('provides verified matching EN and VI slide sets with alt text', () => {
    expect(DEFAULT_PIXEL_SLIDES).toHaveLength(3)
    expect(DEFAULT_PIXEL_SLIDES_VI).toHaveLength(3)
    expect(DEFAULT_PIXEL_SLIDES[0]?.title).toBe('Golden Tide Shore')
    expect(DEFAULT_PIXEL_SLIDES[1]?.title).toBe('Alpine Pine Dusk')
    expect(DEFAULT_PIXEL_SLIDES[2]?.title).toBe('Glacial Valley Ridge')
    expect(DEFAULT_PIXEL_SLIDES_VI[0]?.title).toBe('Bờ biển bình minh')
    expect(DEFAULT_PIXEL_SLIDES_VI[1]?.title).toBe('Hoàng hôn rừng thông')
    expect(DEFAULT_PIXEL_SLIDES_VI[2]?.title).toBe('Thung lũng núi tuyết')
    for (let i = 0; i < DEFAULT_PIXEL_SLIDES.length; i += 1) {
      expect(DEFAULT_PIXEL_SLIDES[i]?.imageUrl).toBe(DEFAULT_PIXEL_SLIDES_VI[i]?.imageUrl)
      expect(DEFAULT_PIXEL_SLIDES[i]?.alt?.length).toBeGreaterThan(10)
      expect(DEFAULT_PIXEL_SLIDES_VI[i]?.alt?.length).toBeGreaterThan(10)
    }
  })
})
