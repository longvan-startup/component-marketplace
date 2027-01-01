/**
 * Writes a post without leaving the tab: one sheet to type on, like a note, rather
 * than a form. The topic changes the question the sheet asks.
 */
import type { CatalogComponent } from '@marketplace/shared'
import { useState } from 'react'
import { ScrollView, StyleSheet, TextInput, View } from 'react-native'

import { FORUM_LIMITS } from '../../../data/community/types'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useNav } from '../../../shell/nav/nav-context'
import { useTheme } from '../../../theme/theme-context'
import { Button } from '../../../ui/controls/button'
import { BottomSheet } from '../../../ui/sheet/bottom-sheet'
import { Text } from '../../../ui/typography/text'
import { TextTabs } from '../hub/text-tabs'
import { AuthBanner } from '../parts/auth-banner'
import { AttachedComponent, ComponentList } from './attach'
import { TagField } from './tag-field'
import { COMPOSE_TOPICS, type ComposeStart, useCompose } from './use-compose'

const TITLE_LENGTH = 160

export function ComposeSheet({
  items,
  start,
  onPublished,
  onClose,
}: {
  items: readonly CatalogComponent[]
  start: ComposeStart
  onPublished: (id: string) => void
  onClose: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const c = m.composer
  const nav = useNav()
  const post = useCompose(start, (id) => {
    onClose()
    onPublished(id)
  })
  const [picking, setPicking] = useState(false)
  const attached = items.find((item) => item.slug === post.component)
  const started = post.title.trim() !== '' || post.body.trim() !== ''
  const missing =
    post.titleMissing > 0
      ? c.titleMissing(post.titleMissing)
      : post.bodyMissing > 0
        ? c.bodyMissing(post.bodyMissing)
        : null
  const field = {
    placeholderTextColor: palette.mutedForeground,
    cursorColor: palette.primary,
  } as const
  return (
    <BottomSheet tall label={c.title} closeLabel={c.close} onClose={onClose}>
      {(close) => (
        <>
          <View style={styles.topics}>
            <TextTabs
              label={c.categoryLabel}
              items={COMPOSE_TOPICS.map((id) => ({ id, label: m.categories[id] }))}
              value={post.topic}
              onSelect={(topic) => post.change({ topic })}
            />
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            style={styles.scroll}
            contentContainerStyle={styles.sheet}
          >
            <TextInput
              {...field}
              autoFocus
              multiline
              submitBehavior="blurAndSubmit"
              maxLength={TITLE_LENGTH}
              value={post.title}
              onChangeText={(title) => post.change({ title: title.replace(/\n/g, ' ') })}
              placeholder={c.ask[post.topic]}
              accessibilityLabel={c.titleLabel}
              style={[styles.title, { color: palette.foreground }]}
            />
            <TextInput
              {...field}
              multiline
              maxLength={FORUM_LIMITS.maxThreadBodyLength}
              value={post.body}
              onChangeText={(body) => post.change({ body })}
              placeholder={c.tell[post.topic]}
              accessibilityLabel={c.bodyLabel}
              style={[styles.body, { color: palette.foreground }]}
            />
            {attached ? (
              <AttachedComponent item={attached} onRemove={() => post.change({ component: '' })} />
            ) : picking ? (
              <ComponentList
                items={items}
                onPick={(component) => {
                  post.change({ component })
                  setPicking(false)
                }}
              />
            ) : null}
            <TagField
              tags={post.tags}
              onAdd={post.addTags}
              onRemove={(tag) => post.change({ tags: post.tags.filter((item) => item !== tag) })}
            />
            {post.problem === 'signin' ? (
              <AuthBanner onSignIn={() => close(() => nav.open({ name: 'login' }))} />
            ) : post.problem ? (
              <Text accessibilityRole="alert" style={[styles.problem, { color: palette.danger }]}>
                {m.problems[post.problem]}
              </Text>
            ) : null}
          </ScrollView>
          <View style={[styles.actions, { borderTopColor: palette.border }]}>
            {attached ? null : (
              <Button
                variant="ghost"
                label={c.attach}
                onPress={() => setPicking(!picking)}
                style={styles.attach}
              />
            )}
            <Text
              accessibilityLiveRegion="polite"
              numberOfLines={2}
              style={[styles.missing, { color: palette.mutedForeground }]}
            >
              {started ? missing : null}
            </Text>
            <Button
              label={c.submit}
              disabled={missing !== null}
              loading={post.sending}
              loadingLabel={m.sending}
              onPress={() => void post.publish()}
            />
          </View>
        </>
      )}
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  topics: { paddingHorizontal: 20 },
  scroll: { flex: 1 },
  sheet: { gap: 12, paddingHorizontal: 20, paddingTop: 16, paddingBottom: 24 },
  title: {
    padding: 0,
    fontFamily: 'Inter_600SemiBold',
    fontSize: 24,
    lineHeight: 31,
    letterSpacing: -0.5,
  },
  body: {
    minHeight: 120,
    padding: 0,
    textAlignVertical: 'top',
    fontFamily: 'Inter_400Regular',
    fontSize: 16,
    lineHeight: 26,
  },
  problem: { fontSize: 14, lineHeight: 20 },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderTopWidth: 1,
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  attach: { paddingHorizontal: 8 },
  missing: { flex: 1, textAlign: 'right', fontSize: 12, lineHeight: 16 },
})
