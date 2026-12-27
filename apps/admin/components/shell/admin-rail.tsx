'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { useMarketplaceUrl } from '../../features/config/marketplace-url'
import { useMessages } from '../../i18n/client'
import { useAdminData } from '../admin-data'
import { IconArrowLeft } from '../admin-icons'
import { ADMIN_PAGES, activeAdminPage } from './nav-items'

/* The floating icon rail: page shortcuts, a tick per component coloured by
   its state, and the way to the public site. */
export function AdminRail() {
  const m = useMessages().shell
  const active = activeAdminPage(usePathname())
  const { items } = useAdminData()
  const marketplaceUrl = useMarketplaceUrl()
  const round =
    'flex size-9 items-center justify-center rounded-xl outline-none transition-colors focus-visible:ring-2 focus-visible:ring-ring'

  return (
    <div className="flex h-full w-11 flex-col items-center gap-2">
      <nav
        aria-label={m.navManage}
        className="flex w-11 flex-col items-center gap-1.5 rounded-full bg-admin-rail py-2 shadow-admin"
      >
        {ADMIN_PAGES.map(({ key, href, Icon }) => (
          <Link
            key={key}
            href={href}
            aria-label={m[key]}
            title={m[key]}
            aria-current={active === key ? 'page' : undefined}
            className={`${round} ${active === key ? 'bg-admin-rail-active text-admin-rail-strong' : 'text-admin-rail-foreground hover:text-admin-rail-strong'}`}
          >
            <Icon className="size-[18px]" />
          </Link>
        ))}
      </nav>
      <div
        aria-hidden="true"
        className="flex min-h-0 w-11 flex-1 flex-col items-center gap-[3px] overflow-hidden rounded-full bg-card py-3 shadow-admin"
      >
        <span className="mb-1 font-mono text-[9px] tabular-nums text-muted-foreground">
          {items.length}
        </span>
        {items.map((item) => (
          <span
            key={item.slug}
            className={`h-0.5 w-4 shrink-0 rounded-full ${!item.isPublished ? 'bg-danger' : item.accessTier === 'pro' ? 'bg-primary' : 'bg-muted-foreground/50'}`}
          />
        ))}
      </div>
      <a
        href={marketplaceUrl}
        aria-label={m.backToSite}
        title={m.backToSite}
        className="flex size-11 shrink-0 items-center justify-center rounded-full bg-admin-rail text-admin-rail-strong shadow-admin outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <IconArrowLeft className="size-[18px]" />
      </a>
    </div>
  )
}
