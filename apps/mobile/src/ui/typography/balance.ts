function lineCount(widths: readonly number[], gap: number, limit: number): number {
  let lines = 1
  let used = 0
  for (const width of widths) {
    const next = used === 0 ? width : used + gap + width
    if (next > limit && used > 0) {
      lines += 1
      used = width
    } else {
      used = next
    }
  }
  return lines
}

/**
 * The CSS `text-wrap: balance` width: the narrowest box that still keeps the
 * words on as many lines as the full width does.
 */
export function balancedWidth(widths: readonly number[], gap: number, max: number): number {
  const lines = lineCount(widths, gap, max)
  let low = Math.min(max, Math.max(0, ...widths))
  let high = max
  while (high - low > 0.5) {
    const middle = (low + high) / 2
    if (lineCount(widths, gap, middle) > lines) low = middle
    else high = middle
  }
  return Math.min(max, Math.ceil(high) + 1)
}
