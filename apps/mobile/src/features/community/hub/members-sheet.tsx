/** Who is in the open group: you once you join, then everyone who wrote in it. */
import { StyleSheet, View } from 'react-native'

import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useSession } from '../../../shell/session/session-context'
import { useTheme } from '../../../theme/theme-context'
import { BottomSheet } from '../../../ui/sheet/bottom-sheet'
import { Text } from '../../../ui/typography/text'
import { personInitials } from '../parts/format'
import { useCommunity } from '../state/community-context'
import type { Hub } from '../state/use-hub'

function Member({ name, role }: { name: string; role?: string }) {
  const { palette } = useTheme()
  return (
    <View style={styles.row}>
      <View style={[styles.avatar, { backgroundColor: palette.muted }]}>
        <Text style={[styles.initials, { color: palette.foreground }]}>{personInitials(name)}</Text>
      </View>
      <Text numberOfLines={1} style={[styles.name, { color: palette.foreground }]}>
        {name}
      </Text>
      {role ? <Text style={[styles.role, { color: palette.primary }]}>{role}</Text> : null}
    </View>
  )
}

export function MembersSheet({ hub, slug }: { hub: Hub; slug: string }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const { user } = useSession()
  const inside = useCommunity().joined.includes(slug)
  const others = inside
    ? hub.people.filter(({ id, name }) => id !== user?.id && name !== m.guestAuthor)
    : hub.people
  return (
    <BottomSheet
      label={m.hub.members}
      closeLabel={m.hub.closeMembers}
      onClose={() => hub.setSheet(null)}
    >
      {() => (
        <View style={styles.list}>
          <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
            {m.hub.members}
          </Text>
          {inside ? <Member name={user ? `${user.name} (${m.hub.you})` : m.hub.you} /> : null}
          {others.map((person) => (
            <Member
              key={person.id}
              name={person.name}
              role={person.badge ? m.badges[person.badge] : undefined}
            />
          ))}
          <Text style={[styles.note, { color: palette.mutedForeground }]}>{m.hub.membersNote}</Text>
        </View>
      )}
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 24, paddingBottom: 12 },
  title: { paddingBottom: 8, fontSize: 20, lineHeight: 28, fontWeight: '600' },
  row: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12 },
  avatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  initials: { fontSize: 13, lineHeight: 18, fontWeight: '500' },
  name: { flex: 1, fontSize: 16, lineHeight: 24 },
  role: { fontSize: 13, lineHeight: 20, fontWeight: '500' },
  note: { paddingTop: 12, fontSize: 13, lineHeight: 20 },
})
