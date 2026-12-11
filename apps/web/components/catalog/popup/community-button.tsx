'use client'

/**
 * Dedicated Community button shown inside a component's DemoBench popup.
 * Links directly to component-scoped discussions/issues on the repository.
 */
import type { CatalogItem } from '../../../features/catalog/catalog-source'
import { useMessages } from '../../../i18n/client'

const COMMUNITY_BASE_URL = 'https://github.com/longvan-startup/component-marketplace/issues'

export function CommunityButton({ item }: { item: CatalogItem }) {
  const m = useMessages().demo.popup
  const href = `${COMMUNITY_BASE_URL}?q=${encodeURIComponent(item.name)}`

  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={m.communityLabel(item.name)}
      className="group inline-flex min-h-9 items-center gap-1.5 rounded-badge border border-primary/35 bg-primary/10 px-3 text-xs font-semibold text-primary transition-all duration-200 hover:border-primary hover:bg-primary hover:text-primary-foreground hover:shadow-[0_0_18px_color-mix(in_srgb,var(--color-violet-500)_40%,transparent)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.96] sm:min-h-10 sm:px-3.5 sm:text-sm"
    >
      <svg
        width="15"
        height="15"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="shrink-0 transition-transform duration-200 group-hover:scale-110"
      >
        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
      <span>{m.community}</span>
      <svg
        width="12"
        height="12"
        viewBox="0 0 16 16"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
        className="hidden shrink-0 opacity-75 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 sm:inline"
      >
        <path d="M5 11 11 5" />
        <path d="M5.5 5H11v5.5" />
      </svg>
    </a>
  )
}
