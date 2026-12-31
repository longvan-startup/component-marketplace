import {
  computeTabLayout,
  DEFAULT_CARD_TONES,
  type FileCardId,
  type FileStackItem,
  type FileStackTone,
  resolveStackTone,
  type TabLayout,
} from './file-stack-math'
import type { SpringFileStackLabels } from './spring-stack-labels'

const DEFAULT_ORDER: readonly FileCardId[] = ['spec', 'receipt', 'blueprint', 'archive']

export interface ResolvedStackCard {
  id: string
  tabLabel: string
  title: string
  summary: string
  footer: string
  tag?: string
  tone: FileStackTone
  layout: TabLayout
}

/** Resolves localized tab, title, body, footer date, and index tag for a folder ID. */
export function cardCopyFor(m: SpringFileStackLabels, id: FileCardId) {
  if (id === 'spec') {
    return {
      tab: m.specTab,
      title: m.specTitle,
      body: m.specBody,
      foot: m.specFoot,
      tag: m.specTag ?? 'Rev 4',
    }
  }
  if (id === 'receipt') {
    return {
      tab: m.recTab,
      title: m.recTitle,
      body: m.recBody,
      foot: m.recFoot,
      tag: m.recTag ?? 'Settled',
    }
  }
  if (id === 'blueprint') {
    return {
      tab: m.cadTab,
      title: m.cadTitle,
      body: m.cadBody,
      foot: m.cadFoot,
      tag: m.cadTag ?? 'Scale 1:50',
    }
  }
  return {
    tab: m.arcTab,
    title: m.arcTitle,
    body: m.arcBody,
    foot: m.arcFoot,
    tag: m.arcTag ?? 'Signed',
  }
}

/** Normalizes consumer items (when non-empty) or falls back to the 4 default archival folders. */
export function resolveStackItems(
  m: SpringFileStackLabels,
  items?: readonly FileStackItem[],
): ResolvedStackCard[] {
  if (items && items.length > 0) {
    return items.map((item, index) => ({
      id: item.id,
      tabLabel: item.tabLabel,
      title: item.title,
      summary: item.summary,
      footer: item.meta,
      tag: item.badge,
      tone: resolveStackTone(item.tone, index),
      layout: computeTabLayout(index, items.length),
    }))
  }
  return DEFAULT_ORDER.map((id, index) => {
    const copy = cardCopyFor(m, id)
    return {
      id,
      tabLabel: copy.tab,
      title: copy.title,
      summary: copy.body,
      footer: copy.foot,
      tag: copy.tag,
      tone: DEFAULT_CARD_TONES[id],
      layout: computeTabLayout(index, DEFAULT_ORDER.length),
    }
  })
}
