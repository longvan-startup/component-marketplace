'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { adminStats } from '../../../features/admin/admin-stats'
import { useMessages } from '../../../i18n/client'
import { useGsapScope } from '../../../lib/gsap'
import { useNavSession } from '../../layout/nav/nav-session'
import { Skeleton } from '../../ui/skeleton'
import { useAdminData } from '../admin-data'
import { DraftsList } from './drafts-list'
import { CategoryBars, ShareRing } from './library-charts'
import { StatCards } from './stat-cards'

/* The admin home: a greeting, the headline numbers and the library at a glance. */
export function OverviewView() {
  const { status } = useAdminData()
  if (status !== 'ready') return <OverviewSkeleton />
  return <OverviewReady />
}

function OverviewReady() {
  const t = useMessages().admin.overview
  const { items } = useAdminData()
  const { user } = useNavSession()
  const stats = useMemo(() => adminStats(items), [items])
  const scopeRef = useRef<HTMLDivElement>(null)
  // The hour is only known on the client, so the greeting waits for mount.
  const [hour, setHour] = useState<number | null>(null)
  useEffect(() => setHour(new Date().getHours()), [])
  const greeting =
    hour === null ? ' ' : hour < 12 ? t.greetMorning : hour < 18 ? t.greetAfternoon : t.greetEvening
  const firstName = user?.name?.trim().split(/\s+/).at(-1)

  useGsapScope(scopeRef, ({ gsap, qa }) => {
    gsap.from(qa('[data-reveal]'), {
      y: 24,
      opacity: 0,
      filter: 'blur(8px)',
      duration: 0.8,
      stagger: 0.07,
      ease: 'expo.out',
      clearProps: 'filter,transform',
    })
    for (const el of qa<HTMLElement>('[data-count]')) {
      const text = el.firstChild
      if (!text) continue
      const counter = { value: 0 }
      gsap.to(counter, {
        value: Number(el.dataset.count),
        duration: 1.4,
        ease: 'power3.out',
        onUpdate: () => {
          text.nodeValue = String(Math.round(counter.value))
        },
      })
    }
    for (const ring of qa<SVGCircleElement>('[data-ring]')) {
      gsap.from(ring, {
        strokeDashoffset: Number(ring.dataset.full),
        duration: 1.6,
        ease: 'expo.out',
        clearProps: 'strokeDashoffset',
      })
    }
    gsap.from(qa('[data-bar]'), {
      scaleX: 0,
      duration: 1.1,
      stagger: 0.05,
      delay: 0.25,
      ease: 'expo.out',
      clearProps: 'transform',
    })
    return undefined
  })

  return (
    <div ref={scopeRef} className="flex flex-col gap-6">
      <header data-reveal className="flex flex-col gap-1">
        <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-4xl">
          {greeting}
          {hour !== null && firstName ? (
            <span className="bg-gradient-to-r from-primary to-primary-light bg-clip-text text-transparent">
              , {firstName}
            </span>
          ) : null}
        </h1>
        <p className="text-muted-foreground">{t.intro}</p>
      </header>
      <StatCards stats={stats} />
      <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <ShareRing stats={stats} />
        <CategoryBars stats={stats} />
      </div>
      <DraftsList items={items} />
    </div>
  )
}

function OverviewSkeleton() {
  return (
    <div aria-busy="true" className="flex flex-col gap-6">
      <Skeleton className="h-10 w-72 rounded-[12px]" />
      <div className="grid grid-cols-2 gap-4 xl:grid-cols-4">
        {['a', 'b', 'c', 'd'].map((key) => (
          <Skeleton key={key} className="h-36 rounded-[24px]" />
        ))}
      </div>
      <div className="grid gap-4 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)]">
        <Skeleton className="h-72 rounded-[24px]" />
        <Skeleton className="h-72 rounded-[24px]" />
      </div>
    </div>
  )
}
