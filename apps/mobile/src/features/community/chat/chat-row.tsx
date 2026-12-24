/** One chat message. Follow-ups from the same author drop the avatar and name. */
import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import type { ChatMessage } from '../../../data/community/types'
import { communityChat } from '../../../i18n/community/chat'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useNav } from '../../../shell/nav/nav-context'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import { personInitials, shortTime } from '../parts/format'
import { RoleMark } from '../parts/tag'
import { RowLink } from './row-link'

/** Longest quote carried from a message into a new thread. */
const QUOTE_LENGTH = 400

export function ChatRow({ message, compact }: { message: ChatMessage; compact: boolean }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const chat = communityChat[locale]
  const nav = useNav()
  /* the web shows the time and the promote link on hover, here a tap does */
  const [open, setOpen] = useState(false)
  const muted = { color: palette.mutedForeground }

  if (message.isDeleted) {
    return <Text style={[styles.gone, muted]}>{chat.deletedMessage}</Text>
  }
  const name = message.author?.name ?? m.deletedAuthor
  const badge = message.author?.badge
  const { linkedThreadId, linkedComponentSlug } = message
  return (
    <Pressable
      onPress={() => setOpen(!open)}
      accessibilityState={{ expanded: open }}
      style={[
        styles.row,
        compact ? styles.compact : styles.full,
        open && { backgroundColor: alpha(palette.muted, 0.45) },
      ]}
    >
      {compact ? (
        <Text style={[styles.sideTime, muted]}>
          {open ? shortTime(message.createdAt, locale) : ''}
        </Text>
      ) : (
        <View
          accessibilityElementsHidden
          importantForAccessibility="no-hide-descendants"
          style={[
            styles.avatar,
            badge === 'core'
              ? {
                  borderColor: alpha(palette.primary, 0.4),
                  backgroundColor: alpha(palette.primary, 0.15),
                }
              : { borderColor: alpha(palette.border, 0.8), backgroundColor: palette.muted },
          ]}
        >
          <Text
            style={[
              styles.initials,
              { color: badge === 'core' ? palette.primary : palette.foreground },
            ]}
          >
            {personInitials(name)}
          </Text>
        </View>
      )}
      <View style={styles.main}>
        {compact ? null : (
          <View style={styles.head}>
            <Text style={[styles.name, { color: palette.foreground }]}>{name}</Text>
            {badge ? <RoleMark label={m.badges[badge]} /> : null}
            <Text style={[styles.time, muted]}>{shortTime(message.createdAt, locale)}</Text>
          </View>
        )}
        <Text style={[styles.body, { color: alpha(palette.foreground, 0.92) }]}>
          {message.body}
        </Text>
        <View style={styles.links}>
          {linkedThreadId ? (
            <RowLink
              tone="primary"
              label={chat.viewThread}
              onPress={() => nav.open({ name: 'thread', id: linkedThreadId })}
            />
          ) : (
            <RowLink
              tone="quiet"
              shown={open}
              label={m.hub.promoteMessage}
              onPress={() =>
                nav.open({
                  name: 'new-thread',
                  component: linkedComponentSlug ?? undefined,
                  body: message.body.slice(0, QUOTE_LENGTH),
                })
              }
            />
          )}
          {linkedComponentSlug ? (
            <RowLink
              label={`${chat.viewComponent}: ${linkedComponentSlug}`}
              onPress={() => nav.openComponent(linkedComponentSlug)}
            />
          ) : null}
        </View>
      </View>
    </Pressable>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, borderRadius: 8 },
  full: { marginTop: 12, paddingHorizontal: 12, paddingVertical: 6 },
  compact: { paddingHorizontal: 12, paddingVertical: 2 },
  gone: { paddingLeft: 56, paddingVertical: 6, fontSize: 12, lineHeight: 16, fontStyle: 'italic' },
  sideTime: {
    width: 36,
    marginTop: 4,
    textAlign: 'right',
    fontFamily: MONO,
    fontSize: 10,
    lineHeight: 15,
  },
  avatar: {
    width: 36,
    height: 36,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    borderWidth: 1,
  },
  initials: { fontFamily: MONO, fontSize: 11, lineHeight: 16.5, fontWeight: '700' },
  main: { flex: 1, gap: 2 },
  head: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  name: { fontSize: 12, lineHeight: 16, fontWeight: '600' },
  time: { fontSize: 11, lineHeight: 14.67 },
  body: { fontSize: 14, lineHeight: 24 },
  links: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8, paddingTop: 6 },
})
