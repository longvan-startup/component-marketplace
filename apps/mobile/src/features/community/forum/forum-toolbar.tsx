/** Search, sort order, the new-thread button and the topic filter over the feed. */
import { Pressable, StyleSheet, View } from 'react-native'

import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useNav } from '../../../shell/nav/nav-context'
import { alpha } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Button } from '../../../ui/controls/button'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import { AuthBanner } from '../parts/auth-banner'
import { HubIcon } from '../parts/hub-icon'
import { TextBox } from '../parts/text-box'
import type { Hub } from '../state/use-hub'
import { Dock } from './dock'

const SORTS = ['active', 'newest', 'top'] as const
const TAGS = ['all', 'help', 'showcase', 'ideas', 'feedback'] as const

export function ForumToolbar({ hub }: { hub: Hub }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const nav = useNav()
  const { feed, group, slug } = hub
  const { category, sort, q } = feed.query
  return (
    <View style={styles.toolbar}>
      <View style={styles.controls}>
        <TextBox
          search
          label={m.searchPlaceholder}
          placeholder={m.searchPlaceholder}
          value={q}
          returnKeyType="search"
          onChangeText={(next) => feed.change({ q: next })}
        />
        <View style={styles.row}>
          <Dock
            label={m.sortLabel}
            options={SORTS.map((id) => ({ id, label: m.sorts[id] }))}
            active={sort}
            onChange={(next) => feed.change({ sort: next })}
          />
          <Button
            label={m.newThread}
            icon={(ink) => <HubIcon name="plus" color={ink} size={15} />}
            onPress={() =>
              nav.open({
                name: 'new-thread',
                component: slug ?? undefined,
                category: category === 'all' ? undefined : category,
              })
            }
            style={styles.create}
          />
        </View>
      </View>
      {group || category === 'announcements' ? null : (
        <Dock
          solid
          label={m.hub.tagFilterLabel}
          options={TAGS.map((id) => ({
            id,
            label: id === 'all' ? m.allCategories : m.categories[id],
          }))}
          active={category}
          onChange={(next) => feed.change({ category: next })}
        />
      )}
      {/* a group the catalog does not list: the feed is still filtered by it */}
      {slug && !group ? (
        <View style={styles.filter}>
          <Text
            style={[
              styles.chip,
              {
                color: palette.primary,
                borderColor: alpha(palette.primary, 0.35),
                backgroundColor: alpha(palette.primary, 0.1),
              },
            ]}
          >
            {m.filteringComponent(slug)}
          </Text>
          <Pressable onPress={hub.goHome} hitSlop={10} accessibilityRole="button">
            <Text style={[styles.clear, { color: palette.mutedForeground }]}>{m.clearFilter}</Text>
          </Pressable>
        </View>
      ) : null}
      {feed.authPrompt ? <AuthBanner /> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  toolbar: { gap: 14, paddingBottom: 20 },
  controls: { gap: 10 },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  create: { gap: 6, borderRadius: 12, paddingHorizontal: 14 },
  filter: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 },
  chip: {
    fontFamily: MONO,
    fontSize: 12,
    lineHeight: 16,
    borderRadius: 8,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  clear: { fontSize: 12, lineHeight: 16, fontWeight: '500', textDecorationLine: 'underline' },
})
