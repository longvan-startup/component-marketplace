import { expect, test } from 'bun:test'
import { mkdir, mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const releases = [
  {
    slug: 'image-accordion',
    files: ['LICENSE.txt', 'README.md', 'image-accordion.tsx', 'image-accordion.css'],
  },
  {
    slug: 'stone-skip',
    files: [
      'LICENSE.txt',
      'README.md',
      'THIRD_PARTY.md',
      'stone-skip.tsx',
      'stone-skip-scene.tsx',
      'stone-skip-physics.ts',
      'stone-skip.css',
    ],
  },
  {
    slug: 'stacked-bars',
    files: [
      'LICENSE.txt',
      'README.md',
      'stacked-bars.tsx',
      'stacked-bars-data.ts',
      'stacked-bars.css',
    ],
  },
]

test('a clean React consumer can compile every published Free source release', async () => {
  const projectDir = await mkdtemp(join(tmpdir(), 'luva-component-consumer-'))

  try {
    const sourceRoot = join(projectDir, 'src')
    for (const release of releases) {
      const sourceDir = join(sourceRoot, release.slug)
      await mkdir(sourceDir, { recursive: true })
      for (const path of release.files) {
        const source = Bun.file(
          new URL(`../../../registry/${release.slug}/1.0.0/${path}`, import.meta.url),
        )
        expect(await source.exists()).toBe(true)
        await Bun.write(join(sourceDir, path), source)
      }
    }

    await writeFile(
      join(projectDir, 'package.json'),
      JSON.stringify({
        name: 'luva-release-consumer-fixture',
        private: true,
        peerDependencies: { react: '^19.0.0', 'react-dom': '^19.0.0' },
      }),
    )
    await writeFile(
      join(sourceRoot, 'consumer.tsx'),
      [
        "import { createElement } from 'react'",
        "import { ImageAccordion } from './image-accordion/image-accordion'",
        "import './image-accordion/image-accordion.css'",
        "import { StoneSkip } from './stone-skip/stone-skip'",
        "import './stone-skip/stone-skip.css'",
        "import { StackedBars } from './stacked-bars/stacked-bars'",
        "import './stacked-bars/stacked-bars.css'",
        'export const installedComponents = [',
        "  createElement(ImageAccordion, { items: [{ name: 'Sample', src: '/sample.jpg', alt: 'Sample' }] }),",
        '  createElement(StoneSkip, { power: 100, skips: 2 }),',
        '  createElement(StackedBars, { bars: 8, gap: 6 }),',
        ']',
      ].join('\n'),
    )

    const result = await Bun.build({
      entrypoints: [join(sourceRoot, 'consumer.tsx')],
      outdir: join(projectDir, 'dist'),
      target: 'browser',
      external: ['react', 'react-dom', 'react/jsx-runtime'],
    })

    expect(result.success).toBe(true)
    expect(result.outputs.some((output) => output.path.endsWith('consumer.js'))).toBe(true)
    expect(result.outputs.some((output) => output.path.endsWith('.css'))).toBe(true)
  } finally {
    await rm(projectDir, { recursive: true, force: true })
  }
})

test('a clean React consumer can compile the Pro Glass Bubble release', async () => {
  const projectDir = await mkdtemp(join(tmpdir(), 'luva-glass-bubble-consumer-'))

  try {
    const sourceDir = join(projectDir, 'src', 'glass-bubble')
    await mkdir(sourceDir, { recursive: true })
    for (const path of ['glass-bubble.tsx', 'use-glass-bubble-position.ts', 'glass-bubble.css']) {
      const source = Bun.file(
        new URL(`../../../registry/glass-bubble/1.0.0/${path}`, import.meta.url),
      )
      expect(await source.exists()).toBe(true)
      await Bun.write(join(sourceDir, path), source)
    }

    await writeFile(
      join(projectDir, 'package.json'),
      JSON.stringify({
        name: 'luva-glass-bubble-consumer-fixture',
        private: true,
        peerDependencies: { react: '^19.0.0', 'react-dom': '^19.0.0' },
      }),
    )
    const entrypoint = join(projectDir, 'src', 'consumer.tsx')
    await writeFile(
      entrypoint,
      [
        "import { createElement } from 'react'",
        "import { GlassBubble } from './glass-bubble/glass-bubble'",
        "import './glass-bubble/glass-bubble.css'",
        'export const installedComponent = createElement(GlassBubble, {',
        "  image: '/project.jpg',",
        "  label: 'Project image',",
        "  instructions: 'Use arrow keys to move the sphere.',",
        "  resetLabel: 'Reset position',",
        "  formatPosition: (x: number, y: number) => String(x) + '%, ' + String(y) + '%',",
        '})',
      ].join('\n'),
    )

    const result = await Bun.build({
      entrypoints: [entrypoint],
      outdir: join(projectDir, 'dist'),
      target: 'browser',
      external: ['react', 'react-dom', 'react/jsx-runtime'],
    })

    expect(result.success).toBe(true)
    expect(result.outputs.some((output) => output.path.endsWith('consumer.js'))).toBe(true)
    expect(result.outputs.some((output) => output.path.endsWith('.css'))).toBe(true)
  } finally {
    await rm(projectDir, { recursive: true, force: true })
  }
})
