import { afterEach, describe, expect, test } from 'bun:test'
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join, resolve } from 'node:path'
import { GENERATED_FILE_REL, generateRegistryIndexContent } from './registry-codegen'

const tempDirs: string[] = []

afterEach(() => {
  while (tempDirs.length > 0) {
    const dir = tempDirs.pop()
    if (dir) rmSync(dir, { recursive: true, force: true })
  }
})

describe('registry-codegen', () => {
  test('generated web registry index on disk matches packages/registry without drift', async () => {
    const root = resolve(import.meta.dir, '..')
    const expected = await generateRegistryIndexContent(root)
    const actual = readFileSync(resolve(root, GENERATED_FILE_REL), 'utf8')
    expect(actual).toBe(expected)
  })

  test('includes components with meta.json in GENERATED_CRAFT_RUNTIME and GENERATED_WEB_META', async () => {
    const root = mkdtempSync(join(tmpdir(), 'luva-codegen-'))
    tempDirs.push(root)

    mkdirSync(join(root, 'packages/registry/src/magnet-button'), { recursive: true })
    writeFileSync(
      join(root, 'packages/registry/registry.json'),
      JSON.stringify([
        {
          slug: 'magnet-button',
          name: 'Magnet Button',
          description: 'Magnetic CTA button.',
          category: 'animation',
          tags: ['button'],
          accessTier: 'free',
          latestVersion: '1.0.0',
          entry: 'magnet-button.tsx',
          exportName: 'MagnetButton',
          dependencies: [],
          registryDependencies: [],
        },
      ]),
    )
    writeFileSync(
      join(root, 'packages/registry/src/magnet-button/meta.json'),
      JSON.stringify({
        summary: { en: 'Magnetic CTA', vi: 'Nut hut con tro' },
        knobs: [
          {
            key: 'strength',
            type: 'range',
            min: 0.1,
            max: 1,
            step: 0.05,
            default: 0.35,
            label: { en: 'Pull', vi: 'Luc hut' },
          },
        ],
      }),
    )

    const output = await generateRegistryIndexContent(root)
    expect(output).toContain("'magnet-button': {")
    expect(output).toContain('@marketplace/registry/components/magnet-button/magnet-button')
    expect(output).toContain('mod.MagnetButton')
    expect(output).toContain(
      '"defaultProps": {"strength":0.35}'.replace('"defaultProps": ', 'defaultProps: '),
    )
    expect(output).toContain('"summary": {')
  })
})
