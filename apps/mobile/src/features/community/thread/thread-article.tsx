/** The post being read: title, who and when, the text, then its actions. */
import type { CatalogComponent, ReactionKind } from '@marketplace/shared'
import * as Clipboard from 'expo-clipboard'
import { useEffect, useRef, useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import type { ThreadDetail } from '../../../data/community/types'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'
import { WEB_BASE_URL } from '../../../web-url'
import { PictureGrid } from '../media/picture-grid'
import { TextAction } from '../parts/actions'
import { shortDate } from '../parts/format'
import { groupName } from '../parts/group-name'
import { ReactionButton } from '../reactions/reaction-button'
import { ReactionSummary } from '../reactions/reaction-summary'
import { ComponentCard } from './component-card'

const COPIED_MS = 1600

export function ThreadArticle({
  thread,
  reaction,
  items,
  onReact,
  onOpenGroup,
}: {
  thread: ThreadDetail
  reaction: ReactionKind | undefined
  items: readonly CatalogComponent[]
  onReact: (kind: ReactionKind | null) => void
  onOpenGroup?: (slug: string) => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const [copied, setCopied] = useState(false)
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined)
  useEffect(() => () => clearTimeout(timer.current), [])
  const slug = thread.componentSlug
  const meta = [styles.meta, { color: palette.mutedForeground }]

  const copyLink = async () => {
    const url = `${WEB_BASE_URL}/community/threads/${thread.id}`
    if (!(await Clipboard.setStringAsync(url).catch(() => false))) return
    setCopied(true)
    clearTimeout(timer.current)
    timer.current = setTimeout(() => setCopied(false), COPIED_MS)
  }
  return (
    <View>
      <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
        {thread.title}
      </Text>
      <View style={styles.line}>
        <Text style={[styles.meta, { color: palette.foreground }]}>
          {thread.author?.name ?? m.deletedAuthor}
        </Text>
        {slug ? (
          <Pressable
            disabled={!onOpenGroup}
            onPress={() => onOpenGroup?.(slug)}
            hitSlop={10}
            accessibilityRole={onOpenGroup ? 'button' : 'text'}
          >
            <Text style={meta}>{groupName(slug, items)}</Text>
          </Pressable>
        ) : null}
        <Text style={meta}>{shortDate(thread.createdAt, locale)}</Text>
      </View>
      {thread.body ? (
        <Text selectable style={[styles.body, { color: palette.foreground }]}>
          {thread.body}
        </Text>
      ) : null}
      {thread.attachments?.length ? (
        <View style={styles.pictures}>
          <PictureGrid attachments={thread.attachments} />
        </View>
      ) : null}
      {thread.tags.length > 0 ? (
        <View style={styles.tags}>
          {thread.tags.map((tag) => (
            <Text key={tag} style={meta}>
              #{tag}
            </Text>
          ))}
        </View>
      ) : null}
      {slug ? <ComponentCard slug={slug} items={items} /> : null}
      <View style={styles.actions}>
        <ReactionButton named count={thread.upvoteCount} reaction={reaction} onReact={onReact} />
        <TextAction
          label={copied ? m.hub.linkCopied : m.hub.copyLink}
          onPress={() => void copyLink()}
        />
        <View style={styles.summary}>
          <ReactionSummary thread={thread} />
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  title: { fontSize: 24, lineHeight: 31, fontWeight: '700', letterSpacing: -0.5 },
  line: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, marginTop: 8 },
  meta: { fontSize: 14, lineHeight: 20 },
  body: { marginTop: 20, fontSize: 16, lineHeight: 27 },
  pictures: { marginTop: 16 },
  summary: { marginLeft: 'auto' },
  tags: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 12, marginTop: 16 },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    columnGap: 20,
    marginTop: 14,
  },
})
