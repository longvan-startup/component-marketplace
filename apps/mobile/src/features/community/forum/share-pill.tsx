/** Copies the web link of a thread and says so for a moment. */
import * as Clipboard from 'expo-clipboard'
import { useEffect, useRef, useState } from 'react'

import { communityHubCopy } from '../../../i18n/community/hub'
import { useLocale } from '../../../i18n/locale-context'
import { WEB_BASE_URL } from '../../../web-url'
import { ActionPill } from '../parts/pills'

const COPIED_MS = 1600

export function SharePill({ threadId }: { threadId: string }) {
  const { locale } = useLocale()
  const m = communityHubCopy[locale]
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const share = async () => {
    const url = `${WEB_BASE_URL}/community/threads/${threadId}`
    if (!(await Clipboard.setStringAsync(url).catch(() => false))) return
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), COPIED_MS)
  }
  return <ActionPill label={copied ? m.sharedAction : m.shareAction} onPress={() => void share()} />
}
