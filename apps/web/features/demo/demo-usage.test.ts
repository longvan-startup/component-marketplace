import { expect, test } from 'bun:test'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { demoGuides } from '../../i18n/messages/demo-guides'

const registry = join(import.meta.dir, '../../../api/registry')
const LUVA_IMPORT = /import (?:type )?\{([^}]*)\} from '@\/components\/luva\/([^/']+)\/([^/']+)'/g

const STYLE_IMPORT = /import '@\/components\/luva\/([^/']+)\/([^/']+\.css)'/g

/** Newest release folder in this repo; undefined for Pro components kept in the private repo. */
function latestRelease(slug: string): string | undefined {
  const dir = join(registry, slug)
  if (!existsSync(dir)) return undefined
  const newest = readdirSync(dir)
    .filter((name) => /^\d+\.\d+\.\d+$/.test(name))
    .sort((a, b) => a.localeCompare(b, 'en', { numeric: true }))
    .at(-1)
  return newest && join(dir, newest)
}

for (const [locale, guides] of Object.entries(demoGuides)) {
  test(`${locale}: every copied example imports the file the install creates`, () => {
    for (const [slug, { usage }] of Object.entries(guides)) {
      const imports = [...usage.matchAll(LUVA_IMPORT)]
      expect(imports.length, slug).toBeGreaterThan(0)
      expect(usage, slug).not.toMatch(/(?:from|import) '\.{1,2}\//)

      const release = latestRelease(slug)
      for (const [, folder, file = ''] of usage.matchAll(STYLE_IMPORT)) {
        expect(folder).toBe(slug)
        if (release) expect(existsSync(join(release, file)), `${slug}: ${file}`).toBe(true)
      }
      for (const [, names = '', folder, file] of imports) {
        expect(folder).toBe(slug)
        if (!release) continue
        const path = ['.tsx', '.ts'].map((ext) => join(release, `${file}${ext}`)).find(existsSync)
        expect(path, `${slug}: ${file} is not in the release`).toBeDefined()
        const source = readFileSync(path as string, 'utf8')
        for (const name of names
          .split(',')
          .map((part) => part.trim().replace(/^type /, ''))
          .filter(Boolean)) {
          const exported = new RegExp(`\\b${name}\\b`).test(source)
          expect(exported, `${slug} exports ${name}`).toBe(true)
        }
      }
    }
  })

  test(`${locale}: the props table only lists props the release has`, () => {
    for (const [slug, { props }] of Object.entries(guides)) {
      const release = latestRelease(slug)
      if (!release) continue
      const source = readdirSync(release)
        .filter((name) => /\.tsx?$/.test(name))
        .map((name) => readFileSync(join(release, name), 'utf8'))
        .join('\n')
      for (const name of props.flatMap((prop) => prop.name.match(/\w+/g) ?? [])) {
        expect(new RegExp(`\\b${name}\\??\\s*[:,=}]`).test(source), `${slug}: ${name}`).toBe(true)
      }
    }
  })

  test(`${locale}: an example that passes a function is a client component`, () => {
    for (const [slug, { usage }] of Object.entries(guides)) {
      if (/=>|\bon[A-Z]\w*=\{|\buse[A-Z]\w*\(/.test(usage)) {
        expect(usage.startsWith("'use client'\n"), slug).toBe(true)
      }
    }
  })
}
