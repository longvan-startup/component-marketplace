/**
 * Width and height read from the bytes of a PNG, JPEG or WebP. The size a client claims
 * would let a small file unfold into a picture that freezes everyone who opens it.
 */
export interface ImageSize {
  width: number
  height: number
}

const text = (bytes: Buffer, at: number) => bytes.toString('latin1', at, at + 4)

function webpSize(bytes: Buffer): ImageSize | null {
  const chunk = text(bytes, 12)
  if (chunk === 'VP8X') {
    return { width: bytes.readUIntLE(24, 3) + 1, height: bytes.readUIntLE(27, 3) + 1 }
  }
  if (chunk === 'VP8L') {
    const bits = bytes.readUInt32LE(21)
    return { width: (bits & 0x3fff) + 1, height: ((bits >>> 14) & 0x3fff) + 1 }
  }
  if (chunk === 'VP8 ') {
    return { width: bytes.readUInt16LE(26) & 0x3fff, height: bytes.readUInt16LE(28) & 0x3fff }
  }
  return null
}

function jpegSize(bytes: Buffer): ImageSize | null {
  let at = 2
  while (bytes[at] === 0xff) {
    const marker = bytes.readUInt8(at + 1)
    /* C0 to CF hold the frame, apart from the tables C4, C8 and CC */
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { width: bytes.readUInt16BE(at + 7), height: bytes.readUInt16BE(at + 5) }
    }
    at += marker === 0xff ? 1 : 2 + bytes.readUInt16BE(at + 2)
  }
  return null
}

/** Null when the header is cut short or broken. */
export function readImageSize(bytes: Buffer): ImageSize | null {
  try {
    const size =
      text(bytes, 12) === 'IHDR'
        ? { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) }
        : text(bytes, 0) === 'RIFF'
          ? webpSize(bytes)
          : jpegSize(bytes)
    return size && size.width > 0 && size.height > 0 ? size : null
  } catch {
    return null
  }
}
