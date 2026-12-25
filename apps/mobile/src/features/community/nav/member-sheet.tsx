/** The right sheet: who wrote here, a short guide, and the components they mention. */
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'

import type { ChatMessage, PublicAuthor, ThreadSummary } from '../../../data/community/types'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { alpha, EMERALD } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import { SideSheet } from '../hub/side-sheet'
import { personInitials } from '../parts/format'
import { RoleMark } from '../parts/tag'
import { GroupHeading } from './channel-item'

function Members({ title, people }: { title: string; people: readonly PublicAuthor[] }) {
  const { palette } = useTheme()
  const { badges } = communityCopy[useLocale().locale]
  if (people.length === 0) return null
  return (
    <View style={styles.block}>
      <GroupHeading title={`${title} (${people.length})`} />
      <View style={styles.people}>
        {people.map((person) => (
          <View key={person.id} style={styles.person}>
            <View
              style={[
                styles.avatar,
                { borderColor: alpha(palette.border, 0.8), backgroundColor: palette.surface },
              ]}
            >
              <Text style={[styles.initials, { color: palette.foreground }]}>
                {personInitials(person.name)}
              </Text>
              <View
                style={[
                  styles.online,
                  { borderColor: palette.surface, backgroundColor: EMERALD[500] },
                ]}
              />
            </View>
            <Text numberOfLines={1} style={[styles.name, { color: palette.foreground }]}>
              {person.name}
            </Text>
            {person.badge ? <RoleMark label={badges[person.badge]} /> : null}
          </View>
        ))}
      </View>
    </View>
  )
}

export function MemberSheet({
  messages,
  threads,
  onOpenComponent,
  onClose,
}: {
  messages: readonly ChatMessage[]
  threads: readonly ThreadSummary[]
  onOpenComponent: (slug: string) => void
  onClose: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale].hub
  const authors = new Map<string, PublicAuthor>()
  for (const { author } of [...messages, ...threads]) {
    if (author && !authors.has(author.id)) authors.set(author.id, author)
  }
  const people = [...authors.values()]
  const slugs = new Set([
    ...messages.flatMap((message) => message.linkedComponentSlug ?? []),
    ...threads.flatMap((thread) => thread.componentSlug ?? []),
  ])
  return (
    <SideSheet side="right" closeLabel={m.toggleInfo} onClose={onClose}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        style={{ backgroundColor: alpha(palette.muted, 0.3) }}
        contentContainerStyle={styles.list}
      >
        <Members title={m.roleCore} people={people.filter(({ badge }) => badge === 'core')} />
        <Members title={m.rolePro} people={people.filter(({ badge }) => badge === 'pro')} />
        <Members title={m.roleMembers} people={people.filter(({ badge }) => !badge)} />
        <View
          style={[
            styles.guide,
            {
              borderColor: alpha(palette.border, 0.75),
              backgroundColor: alpha(palette.surface, 0.8),
            },
          ]}
        >
          <GroupHeading title={m.guideHeading} color={palette.foreground} />
          <Text style={[styles.tip, styles.first, { color: palette.mutedForeground }]}>
            {m.guideChat}
          </Text>
          <Text style={[styles.tip, { color: palette.mutedForeground }]}>{m.guideForum}</Text>
        </View>
        {slugs.size > 0 ? (
          <View style={styles.block}>
            <GroupHeading title={m.componentsHeading} />
            <View style={styles.chips}>
              {[...slugs].slice(0, 8).map((slug) => (
                <Pressable
                  key={slug}
                  onPress={() => onOpenComponent(slug)}
                  hitSlop={4}
                  accessibilityRole="link"
                  style={[
                    styles.chip,
                    { borderColor: alpha(palette.border, 0.8), backgroundColor: palette.surface },
                  ]}
                >
                  <Text style={[styles.slug, { color: alpha(palette.foreground, 0.85) }]}>
                    {slug}
                  </Text>
                </Pressable>
              ))}
            </View>
          </View>
        ) : null}
      </ScrollView>
    </SideSheet>
  )
}

const styles = StyleSheet.create({
  list: { gap: 20, padding: 14 },
  block: { gap: 8 },
  people: { gap: 4 },
  person: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  avatar: {
    width: 32,
    height: 32,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 16,
    borderWidth: 1,
  },
  initials: { fontFamily: MONO, fontSize: 10, lineHeight: 14, fontWeight: '700' },
  online: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 10,
    height: 10,
    borderRadius: 5,
    borderWidth: 2,
  },
  name: { flex: 1, fontSize: 12, lineHeight: 16, fontWeight: '500' },
  guide: { gap: 6, borderRadius: 12, borderWidth: 1, padding: 12 },
  tip: { fontSize: 12, lineHeight: 20 },
  first: { marginTop: 2 },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: { borderRadius: 6, borderWidth: 1, paddingHorizontal: 8, paddingVertical: 4 },
  slug: { fontFamily: MONO, fontSize: 11, lineHeight: 16.5 },
})
