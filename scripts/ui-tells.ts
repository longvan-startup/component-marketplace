/**
 * Finds the two habits that make a screen look machine-made: a small label above a
 * heading (uppercase, letter-spaced) and a sub title under it. The rule itself is in
 * docs/ENGINEERING.md, "Chữ trên giao diện".
 *
 * It cannot judge meaning, so it looks for the shapes they come in: tracked uppercase
 * text in components, and message keys named after the habit.
 */
import type { RuleResult } from './verify-repo-rules'

/* apps/mobile/src joins once the app's own clean-up is on main */
const SCREENS =
  /^(apps\/(web|admin)\/(app|components|features|i18n)|packages\/web-kit\/src)\/.+\.tsx?$/

/** Work shown to visitors, not the site's own screens: demos and sample client sites. */
const SHOWN_WORK =
  /\.test\.tsx?$|^apps\/web\/(components\/showcase|features\/craft|i18n\/messages\/(craft|showcase))|^packages\/web-kit\/src\/catalog\//

const TRACKED_CAPS =
  /\buppercase\b.*\btracking-|\btracking-.*\buppercase\b|textTransform: 'uppercase'/
const SUB_TITLE_KEY = /^\s*(?:readonly )?\w*(?:eyebrow|kicker|tagline|sub_?title|intro)\??:/i

/**
 * Screens that had these before the rule. A number may only go down: fix a file, then
 * lower or remove its line. Never add one.
 */
export const KNOWN_UI_TELLS: Readonly<Record<string, number>> = {
  'apps/admin/components/catalog/catalog-table.tsx': 2,
  'apps/admin/components/editor/drawer-preview.tsx': 1,
  'apps/admin/components/page-header.tsx': 1,
  'apps/admin/components/shell/admin-gate.tsx': 1,
  'apps/admin/components/shell/admin-sidebar.tsx': 1,
  'apps/admin/components/shell/admin-topbar.tsx': 1,
  'apps/admin/components/shell/command-list.tsx': 1,
  'apps/admin/components/shell/sidebar-nav.tsx': 1,
  'apps/admin/components/users/users-table.tsx': 3,
  'apps/admin/i18n/messages/catalog.ts': 2,
  'apps/admin/i18n/messages/control-room-actions.ts': 2,
  'apps/admin/i18n/messages/control-room.ts': 2,
  'apps/admin/i18n/messages/sign-in.ts': 2,
  'apps/admin/i18n/messages/users.ts': 2,
}

export function countUiTells(source: string): number {
  return source.split('\n').filter((line) => TRACKED_CAPS.test(line) || SUB_TITLE_KEY.test(line))
    .length
}

export function isCheckedScreen(path: string): boolean {
  return SCREENS.test(path) && !SHOWN_WORK.test(path)
}

export function checkUiTells(
  files: readonly { path: string; source: string }[],
  known: Readonly<Record<string, number>> = KNOWN_UI_TELLS,
): RuleResult {
  const problems: string[] = []
  const seen = new Set<string>()
  for (const { path, source } of files) {
    if (!isCheckedScreen(path)) continue
    seen.add(path)
    const count = countUiTells(source)
    const allowed = known[path] ?? 0
    if (count > allowed) problems.push(`${path} has ${count}, allowed ${allowed}`)
    if (count < allowed) problems.push(`${path} is down to ${count}, lower its number`)
  }
  for (const path of Object.keys(known)) {
    if (!seen.has(path)) problems.push(`${path} is gone, remove its line`)
  }
  if (problems.length > 0) {
    return {
      rule: 'no-sub-titles',
      ok: false,
      message: `Uppercase labels or sub titles around headings (docs/ENGINEERING.md, "Chữ trên giao diện"; counts in scripts/ui-tells.ts):\n  ${problems.join('\n  ')}`,
    }
  }
  return {
    rule: 'no-sub-titles',
    ok: true,
    message: 'No new uppercase labels or sub titles around headings.',
  }
}
