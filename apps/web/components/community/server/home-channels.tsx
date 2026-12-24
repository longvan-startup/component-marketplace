'use client'

/**
 * Pure Reddit-style Home Sidebar for `/community`:
 * - Primary feed navigation: Feed (`Bảng tin`) & Announcements (`Thông báo`)
 * - Resources right beneath (Guides, FAQ, Membership)
 * - Compact legal links at the bottom replacing the hidden marketing Footer
 */
import Link from 'next/link'
import type { ForumCategorySlug } from '../../../features/community/community-types'
import { useMessages } from '../../../i18n/client'
import { ForumIcon, MegaphoneIcon } from '../hub/community-icons'
import type { HubView } from '../hub/community-sidebar'

export function HomeChannels({
  view,
  exploreActive,
  onSelectForum,
}: {
  view: HubView
  exploreActive: boolean
  onSelectForum: (category: ForumCategorySlug | 'all') => void
}) {
  const c = useMessages().community
  const isFeed = !exploreActive && view.kind === 'forum' && view.category !== 'announcements'
  const isAnnouncements =
    !exploreActive && view.kind === 'forum' && view.category === 'announcements'

  const itemClass = (active: boolean) =>
    `relative flex min-h-9 w-full cursor-pointer items-center gap-2.5 rounded-xl px-3 py-2 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
      active
        ? 'bg-primary/14 font-semibold text-foreground before:absolute before:inset-y-2 before:left-0 before:w-[3px] before:rounded-r-full before:bg-primary'
        : 'text-muted-foreground hover:bg-muted/75 hover:text-foreground'
    }`

  return (
    <div className="flex flex-1 flex-col gap-5 overflow-y-auto px-2.5 py-3.5">
      <nav aria-label={c.hub.forumGroup} className="flex flex-col gap-1">
        <button
          type="button"
          aria-current={isFeed ? 'page' : undefined}
          onClick={() => onSelectForum('all')}
          className={itemClass(isFeed)}
        >
          <ForumIcon
            size={16}
            className={isFeed ? 'shrink-0 text-primary' : 'shrink-0 opacity-70'}
          />
          <span className="truncate">{c.hub.forumChannel}</span>
        </button>

        <button
          type="button"
          aria-current={isAnnouncements ? 'page' : undefined}
          onClick={() => onSelectForum('announcements')}
          className={itemClass(isAnnouncements)}
        >
          <MegaphoneIcon
            size={16}
            className={isAnnouncements ? 'shrink-0 text-primary' : 'shrink-0 opacity-70'}
          />
          <span className="truncate">{c.hub.announcementsChannel}</span>
        </button>
      </nav>

      <section aria-label={c.hub.resourcesGroup} className="border-t border-border/75 pt-4">
        <p className="px-2.5 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
          {c.hub.resourcesGroup}
        </p>
        <ul className="flex flex-col gap-0.5">
          {[
            { href: '/guides', label: c.hub.resourceGuides },
            { href: '/faq', label: c.hub.resourceFaq },
            { href: '/pricing', label: c.hub.resourcePricing },
          ].map((item) => (
            <li key={item.href}>
              <Link href={item.href} className={itemClass(false)}>
                <span className="truncate">{item.label}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      <footer className="mt-auto border-t border-border/65 px-2.5 pt-3.5 text-[11px] leading-5 text-muted-foreground">
        <div className="flex flex-wrap gap-x-3 gap-y-1">
          <Link href="/legal#terms" className="hover:text-foreground">
            {c.hub.legalTerms}
          </Link>
          <Link href="/legal#privacy" className="hover:text-foreground">
            {c.hub.legalPrivacy}
          </Link>
          <Link href="/legal#license" className="hover:text-foreground">
            {c.hub.legalLicense}
          </Link>
        </div>
        <p className="mt-1.5 text-[10.5px] opacity-75">© 2026 {c.hub.workspaceName}</p>
      </footer>
    </div>
  )
}
