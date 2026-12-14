import { describe, expect, test } from 'bun:test'
import { readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

const CRAFT_DIR = new URL('.', import.meta.url)

function listCraftTsx(dir: URL): { name: string; content: string }[] {
  const entries = readdirSync(dir, { withFileTypes: true })
  const out: { name: string; content: string }[] = []
  for (const entry of entries) {
    const child = new URL(entry.isDirectory() ? `${entry.name}/` : entry.name, dir)
    if (entry.isDirectory()) {
      out.push(...listCraftTsx(child))
    } else if (entry.name.endsWith('.tsx')) {
      out.push({ name: join(dir.pathname, entry.name), content: readFileSync(child, 'utf8') })
    }
  }
  return out
}

describe('craft runtime production guardrails', () => {
  const files = listCraftTsx(CRAFT_DIR)

  test('never uses <form> or type="submit" inside sandboxed craft runtimes', () => {
    for (const file of files) {
      expect(
        file.content,
        `${file.name} must not use <form> inside sandbox="allow-scripts"`,
      ).not.toMatch(/<form[\s>]/)
      expect(file.content, `${file.name} must not use type="submit"`).not.toContain('type="submit"')
    }
  })

  test('every *-runtime.tsx CSS Grid wrapper carries min-w-0 to prevent mobile clipping', () => {
    const runtimes = files.filter((file) => file.name.endsWith('-runtime.tsx'))
    expect(runtimes.length).toBeGreaterThanOrEqual(7)
    for (const file of runtimes) {
      expect(file.content, `${file.name} grid child needs min-w-0`).toContain('w-full min-w-0')
    }
  })

  test('3D flip surfaces declare WebkitBackfaceVisibility to prevent iOS Safari bleed-through', () => {
    const flipFaces = files.filter((file) => file.content.includes('rotateY(180deg)'))
    expect(flipFaces.length).toBeGreaterThanOrEqual(1)
    for (const file of flipFaces) {
      if (file.content.includes('backfaceVisibility')) {
        expect(file.content, `${file.name} needs WebkitBackfaceVisibility`).toContain(
          'WebkitBackfaceVisibility',
        )
      }
    }
  })

  test('DemoBench iframe preserves allow="autoplay" alongside sandbox', () => {
    const bench = readFileSync(
      new URL('../../components/catalog/demo/demo-bench-content.tsx', import.meta.url),
      'utf8',
    )
    expect(bench).toContain('allow="autoplay"')
    expect(bench).toContain('sandbox={demoFrameSandbox()}')
  })
})
