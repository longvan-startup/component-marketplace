import { describe, expect, test } from 'bun:test'
import { checkUiTells, countUiTells, isCheckedScreen } from './ui-tells'

const PAGE = 'apps/web/components/home/hero.tsx'

describe('ui-tells', () => {
  test('finds a tracked uppercase label in either class order', () => {
    expect(countUiTells('<p className="text-xs uppercase tracking-wider">New</p>')).toBe(1)
    expect(countUiTells('<p className="tracking-[0.2em] font-mono uppercase">New</p>')).toBe(1)
    expect(countUiTells("  label: { fontSize: 11, textTransform: 'uppercase' },")).toBe(1)
  })

  test('finds sub title copy, also as part of a longer key', () => {
    expect(countUiTells("  subtitle: 'Explore the library.',")).toBe(1)
    expect(countUiTells("  heroSubtitle:\n    'Explore the library.',")).toBe(1)
    expect(countUiTells("    featuredEyebrow: 'Curated',")).toBe(1)
  })

  test('leaves plain uppercase, tight titles and ordinary copy alone', () => {
    expect(countUiTells('<span className="uppercase">vi</span>')).toBe(0)
    expect(countUiTells('<h1 className="text-xl tracking-tight">Feed</h1>')).toBe(0)
    expect(countUiTells("  title: 'Feed',\n  hint: 'We will email you a link.',")).toBe(0)
  })

  test('checks the three apps, not demos, sample sites or tests', () => {
    expect(isCheckedScreen(PAGE)).toBe(true)
    expect(isCheckedScreen('apps/web/app/[lang]/(site)/page.tsx')).toBe(true)
    expect(isCheckedScreen('apps/admin/i18n/messages/users.ts')).toBe(true)
    expect(isCheckedScreen('apps/mobile/src/i18n/vi.ts')).toBe(true)
    expect(isCheckedScreen('apps/web/components/showcase/layouts/a.tsx')).toBe(false)
    expect(isCheckedScreen('apps/web/features/craft/vinyl/a.tsx')).toBe(false)
    expect(isCheckedScreen('packages/registry/src/a.tsx')).toBe(false)
    expect(isCheckedScreen('apps/web/components/a.test.tsx')).toBe(false)
  })

  test('fails a new one and passes a clean screen', () => {
    const bad = { path: PAGE, source: "  subtitle: 'x'," }
    expect(checkUiTells([bad], {}).ok).toBe(false)
    expect(checkUiTells([bad], {}).message).toContain(PAGE)
    expect(checkUiTells([{ path: PAGE, source: "  title: 'x'," }], {}).ok).toBe(true)
  })

  test('a known number can only go down, and has to follow the file', () => {
    const one = { path: PAGE, source: "  subtitle: 'x'," }
    expect(checkUiTells([one], { [PAGE]: 1 }).ok).toBe(true)
    expect(checkUiTells([one], { [PAGE]: 2 }).ok).toBe(false)
    expect(checkUiTells([], { [PAGE]: 1 }).ok).toBe(false)
  })
})
