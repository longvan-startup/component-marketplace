'use client'

/**
 * Keeps the newest message in view, unless the reader has scrolled up, and keeps
 * the reader's place when older messages are put above.
 */
import { type GsapScopeApi, useGsapScope } from '@marketplace/web-kit/lib/gsap'
import { type RefObject, useCallback, useLayoutEffect, useRef } from 'react'
import type { ChatMessage } from '../../../features/community/community-types'

const NEAR_BOTTOM_PX = 120

export function useChatScroll(
  listRef: RefObject<HTMLDivElement | null>,
  messages: readonly ChatMessage[],
  /** Changes when another conversation is shown. */
  viewKey: string,
) {
  const gsapRef = useRef<GsapScopeApi['gsap'] | null>(null)
  const atBottomRef = useRef(true)
  const prevRef = useRef({ viewKey: '', first: '', last: '', height: 0 })
  const first = messages[0]?.id ?? ''
  const last = messages.at(-1)?.id ?? ''

  useGsapScope(listRef, ({ gsap }) => {
    gsapRef.current = gsap
  })

  useLayoutEffect(() => {
    const el = listRef.current
    if (!el) return
    const prev = prevRef.current
    prevRef.current = { viewKey, first, last, height: el.scrollHeight }
    if (prev.viewKey !== viewKey || !prev.last) {
      el.scrollTop = el.scrollHeight
      atBottomRef.current = true
      return
    }
    if (last !== prev.last) {
      if (!atBottomRef.current) return
      el.scrollTop = el.scrollHeight
      const rows = el.querySelectorAll<HTMLElement>('[data-chat-seq]')
      const newest = rows[rows.length - 1]
      if (newest) {
        gsapRef.current?.fromTo(
          newest,
          { opacity: 0, y: 10 },
          { opacity: 1, y: 0, duration: 0.26, ease: 'back.out(1.6)', clearProps: 'transform' },
        )
      }
    } else if (first !== prev.first) {
      el.scrollTop += el.scrollHeight - prev.height
    }
  }, [listRef, viewKey, first, last])

  return {
    onScroll: useCallback(() => {
      const el = listRef.current
      if (!el) return
      atBottomRef.current = el.scrollHeight - el.scrollTop - el.clientHeight < NEAR_BOTTOM_PX
    }, [listRef]),
    /** The reader's own message always comes into view. */
    followNext: useCallback(() => {
      atBottomRef.current = true
    }, []),
  }
}
