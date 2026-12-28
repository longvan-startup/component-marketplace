'use client'

import { useLocale } from '@marketplace/web-kit/i18n/locale'
import { useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { Skeleton } from '@marketplace/web-kit/ui/skeleton'
import { useEffect, useMemo, useRef, useState } from 'react'
import { adminStats, adminStatsFromApi } from '../../features/admin/admin-stats'
import { useMessages } from '../../i18n/client'
import { useAdminData } from '../admin-data'
import { IconPlus } from '../admin-icons'
import { INK_BUTTON, PageHeader } from '../page-header'
import { ComponentTabs } from './component-tabs'
import { DraftsQueue } from './drafts-queue'
import { InstallCard } from './install-card'
import { StatRow } from './stat-row'

/* The overview: four shares, the components by state, and the drafts waiting
   for a decision. */
export function OverviewView() {
  const { status } = useAdminData()
  if (status !== 'ready') return <OverviewSkeleton />
  return <OverviewReady />
}

function OverviewReady() {
  const m = useMessages()
  const t = m.overview
  const locale = useLocale()
  const { items, apiStats, openEditor } = useAdminData()
  const stats = useMemo(
    () => (apiStats ? adminStatsFromApi(apiStats, items) : adminStats(items)),
    [apiStats, items],
  )
  const scopeRef = useRef<HTMLDivElement>(null)
  // The date follows the visitor's clock, so it waits for mount.
  const [today, setToday] = useState('\u00a0')
  useEffect(() => {
    const format = locale === 'vi' ? 'vi-VN' : 'en-US'
    setToday(
      new Date().toLocaleDateString(format, { weekday: 'long', day: 'numeric', month: 'long' }),
    )
  }, [locale])

  useGsapScope(scopeRef, ({ gsap, qa }) => {
    gsap.from(qa('[data-reveal]'), {
      y: 10,
      opacity: 0,
      duration: 0.34,
      stagger: 0.05,
      ease: 'power3.out',
      clearProps: 'transform,opacity',
    })
    gsap.from(qa('[data-tick]'), {
      opacity: 0,
      duration: 0.25,
      stagger: 0.005,
      delay: 0.15,
      ease: 'power1.out',
    })
    return undefined
  })

  return (
    <div ref={scopeRef} className="flex flex-col gap-3">
      <PageHeader title={t.title} intro={today}>
        <button type="button" onClick={() => openEditor(null)} className={INK_BUTTON}>
          <IconPlus className="size-4" />
          {m.catalog.create}
        </button>
      </PageHeader>
      <StatRow stats={stats} />
      <InstallCard />
      <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_288px]">
        <ComponentTabs items={items} />
        <DraftsQueue items={items} />
      </div>
    </div>
  )
}

function OverviewSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-3">
      <Skeleton className="h-14 w-56 rounded-xl" />
      <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
        {['a', 'b', 'c', 'd'].map((key) => (
          <Skeleton key={key} className="h-52 rounded-2xl" />
        ))}
      </div>
      <div className="grid gap-3 xl:grid-cols-[minmax(0,1fr)_288px]">
        <Skeleton className="h-72 rounded-2xl" />
        <Skeleton className="h-72 rounded-2xl" />
      </div>
    </div>
  )
}
