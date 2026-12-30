import { describe, expect, test } from 'bun:test'
import { resolve } from 'node:path'
import type { WebDesignMeta } from '@marketplace/registry'
import {
  checkBatchDiversity,
  checkComposableKitApi,
  checkDesignMetaRequired,
  checkFontHygiene,
  checkNoAiClicheCopy,
  checkNoBrandBleed,
  checkNoChromeSandwich,
  checkNoTemplateShell,
  runRegistryDiversityChecks,
} from './verify-registry-diversity'

const sampleDesign = (overrides: Partial<WebDesignMeta> = {}): WebDesignMeta => ({
  archetype: 'warm-paper',
  anchor: 'Thermal receipt printed on matte cotton stock',
  previewTheme: 'light',
  previewBg: '#ebe7de',
  palette: ['#faf8f2', '#1e2022', '#b33a2b'],
  surface: 'matte cotton paper with crisp perforated edge',
  typography: 'tabular serif totals with grotesk labels',
  signatureDetail: 'serrated bottom edge and stamped ink confirmation',
  ...overrides,
})

describe('verify-registry-diversity', () => {
  test('checkDesignMetaRequired rejects missing or invalid design blocks and accepts valid ones', () => {
    expect(checkDesignMetaRequired('demo', {}).ok).toBe(false)
    expect(checkDesignMetaRequired('demo', null).ok).toBe(false)
    expect(checkDesignMetaRequired('demo', { design: { archetype: 'unknown' } }).ok).toBe(false)
    expect(checkDesignMetaRequired('demo', { design: sampleDesign() }).ok).toBe(true)
  })

  test('checkNoTemplateShell rejects copied shadow and legacy dark rounded-[22px] box', () => {
    expect(
      checkNoTemplateShell('demo', 'className="rounded-lg shadow-[0_20px_48px_rgba(0,0,0,0.48)]"')
        .ok,
    ).toBe(false)
    expect(checkNoTemplateShell('demo', 'className="rounded-[22px] bg-[#111218]"').ok).toBe(false)
    expect(checkNoTemplateShell('demo', 'className="receipt-sheet bg-[#faf8f2]"').ok).toBe(true)
  })

  test('checkNoBrandBleed blocks unjustified #7c3aed in source or palette', () => {
    expect(checkNoBrandBleed('demo', 'const c = "#7c3aed"', sampleDesign()).ok).toBe(false)
    expect(
      checkNoBrandBleed(
        'demo',
        'const c = "#1e2022"',
        sampleDesign({ palette: ['#7c3aed', '#ffffff'] }),
      ).ok,
    ).toBe(false)
    expect(
      checkNoBrandBleed(
        'demo',
        'const c = "#7c3aed"',
        sampleDesign({ brandAccentReason: 'Matches the client brand color specification' }),
      ).ok,
    ).toBe(true)
    expect(checkNoBrandBleed('demo', 'const c = "#b33a2b"', sampleDesign()).ok).toBe(true)
  })

  test('checkNoChromeSandwich blocks mono eyebrow+hint wrappers and uppercase middle-dot chrome', () => {
    const sandwich =
      '<p className="font-mono text-[10.5px] tracking-[0.14em]">{m.heading}</p><p className="text-center font-mono text-[11px]">{m.hint}</p>'
    expect(checkNoChromeSandwich('demo', sandwich).ok).toBe(false)
    expect(checkNoChromeSandwich('demo', 'const title = "SAFETY LOCK · HOLD TO CONFIRM"').ok).toBe(
      false,
    )
    expect(checkNoChromeSandwich('demo', '<button type="button">Save receipt</button>').ok).toBe(
      true,
    )
  })

  test('checkNoAiClicheCopy blocks banned cliché brands and technical-manual UI copy', () => {
    expect(checkNoAiClicheCopy('demo', '<span>Kuro Atelier</span>').ok).toBe(false)
    expect(checkNoAiClicheCopy('demo', '<span>Press to start Web Audio</span>').ok).toBe(false)
    expect(checkNoAiClicheCopy('demo', '<span>60fps animation</span>').ok).toBe(false)
    expect(checkNoAiClicheCopy('demo', '<span>Hanoi Coffee Roasters</span>').ok).toBe(true)
  })

  test('checkBatchDiversity rejects repeated consecutive archetypes and 3 consecutive dark themes', () => {
    expect(
      checkBatchDiversity([
        { slug: 'a', design: sampleDesign({ archetype: 'warm-paper', previewTheme: 'light' }) },
        { slug: 'b', design: sampleDesign({ archetype: 'warm-paper', previewTheme: 'dark' }) },
      ]).ok,
    ).toBe(false)

    expect(
      checkBatchDiversity([
        { slug: 'a', design: sampleDesign({ archetype: 'warm-paper', previewTheme: 'dark' }) },
        { slug: 'b', design: sampleDesign({ archetype: 'swiss-editorial', previewTheme: 'dark' }) },
        { slug: 'c', design: sampleDesign({ archetype: 'neo-brutalist', previewTheme: 'dark' }) },
      ]).ok,
    ).toBe(false)

    expect(
      checkBatchDiversity([
        { slug: 'a', design: sampleDesign({ archetype: 'warm-paper', previewTheme: 'dark' }) },
        {
          slug: 'b',
          design: sampleDesign({ archetype: 'swiss-editorial', previewTheme: 'light' }),
        },
        { slug: 'c', design: sampleDesign({ archetype: 'neo-brutalist', previewTheme: 'dark' }) },
      ]).ok,
    ).toBe(true)
  })

  test('checkFontHygiene rejects OS serif fallbacks outside editorial archetypes', () => {
    expect(
      checkFontHygiene(
        'demo',
        'font-family: Cambria, serif;',
        sampleDesign({ archetype: 'daylight-minimal' }),
      ).ok,
    ).toBe(false)
    expect(
      checkFontHygiene(
        'demo',
        'font-family: "Times New Roman", serif;',
        sampleDesign({ archetype: 'warm-paper' }),
      ).ok,
    ).toBe(false)
    expect(
      checkFontHygiene(
        'demo',
        'font-family: Cambria, serif;',
        sampleDesign({ archetype: 'swiss-editorial' }),
      ).ok,
    ).toBe(true)
    expect(
      checkFontHygiene(
        'demo',
        'font-family: var(--font-sans, ui-sans-serif, system-ui, sans-serif);',
        sampleDesign({ archetype: 'daylight-minimal' }),
      ).ok,
    ).toBe(true)
  })

  test('checkComposableKitApi requires >=2 exported primitives with consumer props for kit slugs', () => {
    expect(
      checkComposableKitApi(
        'pixel-retro-controls',
        'export function PixelRetroControls({ initialXp = 0 }) { return <div /> }',
      ).ok,
    ).toBe(false)
    expect(
      checkComposableKitApi(
        'sample-buttons',
        'export function PrimaryButton() { return <button /> }\nexport function SecondaryButton() { return <button /> }',
      ).ok,
    ).toBe(false)
    expect(
      checkComposableKitApi(
        'pixel-retro-controls',
        'export function PixelButton({ variant, onClick, className }: Props) {}\nexport function PixelSwitch({ onCheckedChange }: SwitchProps) {}\nexport function PixelRetroControls() {}',
      ).ok,
    ).toBe(true)
    expect(
      checkComposableKitApi(
        'vietqr-transfer-pad',
        'export function VietQrTransferPad() { return <div /> }',
      ).ok,
    ).toBe(true)
  })

  test('passes on the current repository state (active diversity checks on redesigned slugs)', () => {
    const root = resolve(import.meta.dir, '..')
    const results = runRegistryDiversityChecks(root)
    expect(results.length).toBeGreaterThan(0)
    expect(results.every((r) => r.ok)).toBe(true)
  })
})
