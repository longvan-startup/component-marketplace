import { GENERATED_WEB_META } from '../craft/generated/registry-index'
import type { DemoTheme } from './demo-bridge'

/** Returns a component's native preview theme when declared, falling back to the document theme. */
export function getInitialStageTheme(slug: string, docTheme?: string): DemoTheme {
  const declared = GENERATED_WEB_META[slug]?.design?.previewTheme
  if (declared) return declared
  const resolved =
    docTheme ??
    (typeof document !== 'undefined' ? document.documentElement.dataset.theme : undefined)
  return resolved === 'light' ? 'light' : 'dark'
}
