/** The menu of Community: feed, announcements and the kinds of component. A kind with
 *  joined groups unfolds into them, so every group joined can be found again here. */
import type { CatalogCategory, CatalogComponent } from '@marketplace/shared'
import { useState } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import { CATEGORY_ORDER } from '../../../data/catalog/catalog-view'
import { catalogCopy } from '../../../i18n/catalog/catalog'
import { communityHubCopy } from '../../../i18n/community/hub'
import { useLocale } from '../../../i18n/locale-context'
import { useTheme } from '../../../theme/theme-context'
import { BottomSheet } from '../../../ui/sheet/bottom-sheet'
import { Text } from '../../../ui/typography/text'
import { useCommunity } from '../state/community-context'
import type { Hub } from '../state/use-hub'

const KINDS = CATEGORY_ORDER.filter((kind): kind is CatalogCategory => kind !== 'all')

function Row({
  label,
  on,
  inner = false,
  count = 0,
  expanded,
  onPress,
}: {
  label: string
  on: boolean
  /** Sits under a kind. */
  inner?: boolean
  count?: number
  expanded?: boolean
  onPress: () => void
}) {
  const { palette } = useTheme()
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on, expanded }}
      style={({ pressed }) => [
        styles.row,
        inner && styles.inner,
        (on || pressed) && { backgroundColor: palette.muted },
      ]}
    >
      <Text
        numberOfLines={1}
        style={[
          styles.label,
          inner && styles.innerLabel,
          on && styles.on,
          { color: palette.foreground },
        ]}
      >
        {label}
      </Text>
      {count > 0 ? (
        <Text style={[styles.count, { color: palette.mutedForeground }]}>{count}</Text>
      ) : null}
    </Pressable>
  )
}

export function PlacesSheet({ hub, items }: { hub: Hub; items: readonly CatalogComponent[] }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityHubCopy[locale]
  const { joined } = useCommunity()
  const [open, setOpen] = useState(KINDS.find((kind) => kind === hub.place) ?? null)
  return (
    <BottomSheet label={m.navLabel} closeLabel={m.closeMenu} onClose={() => hub.setSheet(null)}>
      {(close) => (
        <View style={styles.list}>
          <Row label={m.feed} on={hub.place === 'feed'} onPress={() => close(() => hub.goHome())} />
          <Row
            label={m.announcements}
            on={hub.place === 'announcements'}
            onPress={() => close(() => hub.goHome('announcements'))}
          />
          <Text style={[styles.heading, { color: palette.mutedForeground }]}>{m.groups}</Text>
          {KINDS.map((kind) => {
            const groups = items.filter(
              (item) => item.category === kind && joined.includes(item.slug),
            )
            const browse = () => close(() => hub.openKind(kind))
            const empty = groups.length === 0
            return (
              <View key={kind}>
                <Row
                  label={catalogCopy[locale].categories[kind]}
                  on={empty && hub.place === kind}
                  count={groups.length}
                  expanded={empty ? undefined : open === kind}
                  onPress={empty ? browse : () => setOpen(open === kind ? null : kind)}
                />
                {!empty && open === kind ? (
                  <>
                    {groups.map((item) => (
                      <Row
                        key={item.slug}
                        inner
                        label={item.name}
                        on={hub.group?.slug === item.slug}
                        onPress={() => close(() => hub.openGroup(item.slug))}
                      />
                    ))}
                    <Row inner label={m.findGroups} on={hub.kind === kind} onPress={browse} />
                  </>
                ) : null}
              </View>
            )
          })}
        </View>
      )}
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  list: { paddingHorizontal: 12, paddingBottom: 8 },
  row: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 14,
    paddingHorizontal: 12,
  },
  inner: { minHeight: 46, marginLeft: 16 },
  label: { flex: 1, fontSize: 17, lineHeight: 24 },
  innerLabel: { fontSize: 15, lineHeight: 22 },
  on: { fontWeight: '600' },
  count: { fontSize: 14, lineHeight: 20 },
  heading: {
    paddingHorizontal: 12,
    paddingTop: 16,
    paddingBottom: 4,
    fontSize: 13,
    lineHeight: 20,
  },
})
