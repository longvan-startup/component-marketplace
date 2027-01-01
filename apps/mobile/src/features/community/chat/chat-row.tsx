/** One chat message. Messages sent in a row by the same person share one name line. */
import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import type { ChatMessage } from '../../../data/community/types'
import { communityChat } from '../../../i18n/community/chat'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useNav } from '../../../shell/nav/nav-context'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'
import { PictureGrid } from '../media/picture-grid'
import { shortTime } from '../parts/format'
import { groupName } from '../parts/group-name'

/** Longest quote carried from a message into a new post. */
const QUOTE_LENGTH = 400

export function ChatRow({
  message,
  compact,
  inGroup,
  onTurnIntoPost,
}: {
  message: ChatMessage
  compact: boolean
  /** inside a group every message is about that component, so its link is left out */
  inGroup: boolean
  onTurnIntoPost: (body: string) => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const copy = communityChat[locale]
  const nav = useNav()
  /* the web shows "turn into a post" on hover, here a tap does */
  const [open, setOpen] = useState(false)
  const muted = { color: palette.mutedForeground }

  if (message.isDeleted) {
    return <Text style={[styles.gone, muted]}>{copy.deletedMessage}</Text>
  }
  const badge = message.author?.badge
  const { linkedThreadId, linkedComponentSlug } = message
  const time = shortTime(message.createdAt, locale)
  const link = (label: string, ink: string, onPress: () => void) => (
    <Pressable onPress={onPress} hitSlop={8} accessibilityRole="link">
      <Text style={[styles.link, { color: ink }]}>{label}</Text>
    </Pressable>
  )
  return (
    <Pressable
      onPress={() => setOpen(!open)}
      accessibilityState={{ expanded: open }}
      style={compact ? styles.compact : styles.full}
    >
      {compact ? null : (
        <View style={styles.head}>
          <Text style={[styles.name, { color: palette.foreground }]}>
            {message.author?.name ?? m.deletedAuthor}
          </Text>
          {badge ? (
            <Text style={[styles.small, styles.medium, { color: palette.primary }]}>
              {m.badges[badge]}
            </Text>
          ) : null}
          <Text style={[styles.small, muted]}>{time}</Text>
        </View>
      )}
      {message.body ? (
        <Text style={[styles.body, { color: palette.foreground }]}>{message.body}</Text>
      ) : null}
      {message.attachments?.length ? (
        <View style={styles.pictures}>
          <PictureGrid attachments={message.attachments} maxWidth={280} />
        </View>
      ) : null}
      <View style={styles.links}>
        {linkedThreadId
          ? link(copy.viewThread, palette.primary, () =>
              nav.open({ name: 'thread', id: linkedThreadId }),
            )
          : null}
        {linkedComponentSlug && !inGroup
          ? link(groupName(linkedComponentSlug), palette.primary, () =>
              nav.openComponent(linkedComponentSlug),
            )
          : null}
        {open && !linkedThreadId && message.body
          ? link(m.hub.turnIntoPost, palette.mutedForeground, () =>
              onTurnIntoPost(message.body.slice(0, QUOTE_LENGTH)),
            )
          : null}
        {open && compact ? <Text style={[styles.small, muted]}>{time}</Text> : null}
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  full: { marginTop: 20 },
  compact: { marginTop: 4 },
  gone: { marginTop: 20, fontSize: 14, lineHeight: 20, fontStyle: 'italic' },
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'baseline', columnGap: 8 },
  name: { fontSize: 15, lineHeight: 22, fontWeight: '600' },
  small: { fontSize: 12, lineHeight: 18 },
  medium: { fontWeight: '500' },
  body: { fontSize: 15, lineHeight: 23 },
  pictures: { marginTop: 6 },
  links: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 16 },
  link: { fontSize: 13, lineHeight: 24 },
})
