/**
 * Writes a post without leaving the tab: one sheet to type on, like a note, rather
 * than a form. The topic changes the question the sheet asks.
 */
import type { CatalogComponent } from '@marketplace/shared'
import { useRef, useState } from 'react'
import { ScrollView, StyleSheet, TextInput, View } from 'react-native'

import { FORUM_LIMITS } from '../../../data/community/types'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useNav } from '../../../shell/nav/nav-context'
import { useTheme } from '../../../theme/theme-context'
import { BottomSheet } from '../../../ui/sheet/bottom-sheet'
import { Text } from '../../../ui/typography/text'
import { TextTabs } from '../hub/text-tabs'
import { PictureStrip } from '../media/picture-strip'
import { useCaret } from '../media/use-caret'
import { AuthBanner } from '../parts/auth-banner'
import { AttachedComponent, ComponentList } from './attach'
import { ComposeFoot } from './compose-foot'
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
  const setTitle = (title: string) => post.change({ title: title.replace(/\n/g, ' ') })
  const title = useCaret(post.title, setTitle, TITLE_LENGTH)
  const body = useCaret(
    post.body,
    (next) => post.change({ body: next }),
    FORUM_LIMITS.maxThreadBodyLength,
  )
  /** the box written in last: that is where an emoji goes */
  const last = useRef<'title' | 'body'>('title')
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
              onChangeText={setTitle}
              onSelectionChange={title.onSelectionChange}
              onFocus={() => {
                last.current = 'title'
              }}
              placeholder={c.ask[post.topic]}
              accessibilityLabel={c.titleLabel}
              style={[styles.title, { color: palette.foreground }]}
            />
            <TextInput
              {...field}
              multiline
              maxLength={FORUM_LIMITS.maxThreadBodyLength}
              value={post.body}
              onChangeText={(next) => post.change({ body: next })}
              onSelectionChange={body.onSelectionChange}
              onFocus={() => {
                last.current = 'body'
              }}
              placeholder={c.tell[post.topic]}
              accessibilityLabel={c.bodyLabel}
              style={[styles.body, { color: palette.foreground }]}
            />
            <PictureStrip pictures={post.pictures} />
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
          <ComposeFoot
            pictures={post.pictures}
            missing={started ? missing : null}
            ready={missing === null && !post.pictures.sending}
            sending={post.sending}
            onEmoji={(char) => (last.current === 'title' ? title : body).insert(char)}
            onAttach={attached ? undefined : () => setPicking(!picking)}
            onSubmit={() => void post.publish()}
          />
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
})
