import { describe, expect, test } from 'bun:test'
import { readImageSize } from './image-size'

const bytes = (...parts: (string | number[])[]) =>
  Buffer.concat(
    parts.map((part) =>
      typeof part === 'string' ? Buffer.from(part, 'latin1') : Buffer.from(part),
    ),
  )
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]

describe('image size', () => {
  test('is read from PNG, JPEG and the three kinds of WebP', () => {
    const png = bytes(PNG, [0, 0, 0, 13], 'IHDR', [0, 0, 5, 0], [0, 0, 2, 208])
    expect(readImageSize(png)).toEqual({ width: 1280, height: 720 })

    /* the frame comes after another block, as in every real file */
    const jpeg = bytes([0xff, 0xd8, 0xff, 0xe0, 0, 4, 1, 1], [0xff, 0xc2, 0, 11, 8, 2, 208, 5, 0])
    expect(readImageSize(jpeg)).toEqual({ width: 1280, height: 720 })

    const riff = (chunk: string, rest: number[]) =>
      bytes('RIFF', [0, 0, 0, 0], 'WEBP', chunk, [0, 0, 0, 0], rest)
    expect(readImageSize(riff('VP8 ', [0, 0, 0, 0x9d, 1, 0x2a, 0, 5, 208, 2]))).toEqual({
      width: 1280,
      height: 720,
    })
    expect(readImageSize(riff('VP8X', [0, 0, 0, 0, 0xff, 4, 0, 0xcf, 2, 0]))).toEqual({
      width: 1280,
      height: 720,
    })
    const packed = Buffer.alloc(4)
    packed.writeUInt32LE((1280 - 1) | ((720 - 1) << 14))
    expect(readImageSize(riff('VP8L', [0x2f, ...packed]))).toEqual({ width: 1280, height: 720 })
  })

  test('is null for a file that is cut short, empty or has no size', () => {
    expect(readImageSize(bytes(PNG))).toBeNull()
    expect(readImageSize(bytes([0xff, 0xd8, 0xff]))).toBeNull()
    expect(readImageSize(bytes('RIFF', [0, 0, 0, 0], 'WEBPVP8 '))).toBeNull()
    expect(readImageSize(Buffer.alloc(0))).toBeNull()
    expect(
      readImageSize(bytes(PNG, [0, 0, 0, 13], 'IHDR', [0, 0, 0, 0], [0, 0, 2, 208])),
    ).toBeNull()
  })
})
