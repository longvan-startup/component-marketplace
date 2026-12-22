import { ScrollView, StyleSheet, Text, View } from 'react-native'

import type { ForumCategorySlug, MobileThread } from '../../data/community-fixtures'
import { filterThreadsByCategory } from '../../data/community-logic'
import { useLocale } from '../../i18n/locale-context'
import { useTheme } from '../../theme/theme-context'
import { LAYOUT, RADII, SPACING } from '../../theme/tokens'
import { ScalePressable, StateNotice } from '../../ui/primitives'
import { ThreadCard } from './thread-card'

interface ForumListProps {
  threads: readonly MobileThread[]
  category: ForumCategorySlug | 'all'
  onSelectCategory: (next: ForumCategorySlug | 'all') => void
  onUpvote: (threadId: string) => void
  onOpenThread: (thread: MobileThread) => void
  onOpenNewThread: () => void
  onInspectComponentSlug: (slug: string) => void
}

export function ForumList({
  threads,
  category,
  onSelectCategory,
  onUpvote,
  onOpenThread,
  onOpenNewThread,
  onInspectComponentSlug,
}: ForumListProps) {
  const { palette } = useTheme()
  const { t } = useLocale()
  const visibleThreads = filterThreadsByCategory(threads, category)

  const categories: { id: ForumCategorySlug | 'all'; label: string }[] = [
    { id: 'all', label: t('communityAllCategories') },
    { id: 'help', label: t('communityCatHelp') },
    { id: 'showcase', label: t('communityCatShowcase') },
    { id: 'ideas', label: t('communityCatIdeas') },
    { id: 'feedback', label: t('communityCatFeedback') },
    { id: 'announcements', label: t('communityCatAnnouncements') },
  ]

  return (
    <View style={styles.wrap}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.chipsRow}
      >
        {categories.map((cat) => {
          const active = category === cat.id
          return (
            <ScalePressable
              key={cat.id}
              onPress={() => onSelectCategory(cat.id)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={[
                styles.chip,
                {
                  backgroundColor: active ? palette.primary : palette.surface,
                  borderColor: active ? palette.primary : palette.border,
                },
              ]}
            >
              <Text
                style={[
                  styles.chipText,
                  { color: active ? palette.primaryForeground : palette.foreground },
                ]}
              >
                {cat.label}
              </Text>
            </ScalePressable>
          )
        })}
      </ScrollView>

      {visibleThreads.length === 0 ? (
        <StateNotice
          kind="empty"
          title={t('communityNoThreadsTitle')}
          body={t('communityNoThreadsBody')}
          actionLabel={t('communityNewThread')}
          onAction={onOpenNewThread}
        />
      ) : (
        <View style={styles.list}>
          {visibleThreads.map((thread) => (
            <ThreadCard
              key={thread.id}
              thread={thread}
              onUpvote={() => onUpvote(thread.id)}
              onOpen={() => onOpenThread(thread)}
              onInspectComponentSlug={onInspectComponentSlug}
            />
          ))}
        </View>
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  wrap: { gap: SPACING.md },
  chipsRow: { gap: SPACING.sm, paddingVertical: 2 },
  chip: {
    minHeight: LAYOUT.minTapTarget,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.chip,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chipText: { fontSize: 13, fontWeight: '600' },
  list: { gap: SPACING.md },
})
