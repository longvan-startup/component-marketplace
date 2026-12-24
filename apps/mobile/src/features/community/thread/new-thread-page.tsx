/** The new-thread form: the web's /community/new page. */
import type { CatalogComponent } from '@marketplace/shared'
import type { ReactNode } from 'react'
import { Pressable, StyleSheet, View } from 'react-native'

import { FORUM_CATEGORIES } from '../../../data/community/types'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useNav } from '../../../shell/nav/nav-context'
import { alpha, ROSE } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Button } from '../../../ui/controls/button'
import { MONO } from '../../../ui/typography/fonts'
import { Text } from '../../../ui/typography/text'
import { AuthBanner } from '../parts/auth-banner'
import { TextBox } from '../parts/text-box'
import { BackLink } from './back-link'
import { ComponentPicker } from './component-picker'
import { type NewThreadStart, useNewThread } from './use-new-thread'

const OPEN_CATEGORIES = FORUM_CATEGORIES.filter((category) => !category.modOnly)

function Labelled({ label, children }: { label: string; children: ReactNode }) {
  const { palette } = useTheme()
  return (
    <View style={styles.field}>
      <Text style={[styles.label, { color: palette.foreground }]}>{label}</Text>
      {children}
    </View>
  )
}

export function NewThreadPage({
  items,
  start,
}: {
  items: readonly CatalogComponent[]
  start: NewThreadStart
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const nav = useNav()
  const { fields, change, sending, authPrompt, error, submit } = useNewThread(start)
  return (
    <View style={styles.page}>
      <BackLink slug={start.component} />
      <View style={styles.head}>
        <Text style={[styles.eyebrow, { color: palette.primary }]}>{m.composer.eyebrow}</Text>
        <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
          {m.composer.title}
        </Text>
        <Text style={[styles.lead, { color: palette.mutedForeground }]}>{m.composer.subtitle}</Text>
      </View>
      {authPrompt ? <AuthBanner /> : null}
      <View style={styles.form}>
        <View accessibilityRole="radiogroup">
          <Text style={[styles.label, { color: palette.foreground }]}>
            {m.composer.categoryLabel}
          </Text>
          <View style={styles.chips}>
            {OPEN_CATEGORIES.map(({ slug }) => {
              const on = fields.category === slug
              return (
                <Pressable
                  key={slug}
                  onPress={() => change({ category: slug })}
                  hitSlop={6}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: on }}
                  style={[
                    styles.chip,
                    on
                      ? {
                          borderColor: alpha(palette.primary, 0.5),
                          backgroundColor: alpha(palette.primary, 0.14),
                        }
                      : { borderColor: palette.border, backgroundColor: palette.surface },
                  ]}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: on ? palette.primary : palette.mutedForeground },
                    ]}
                  >
                    {m.categories[slug]}
                  </Text>
                </Pressable>
              )
            })}
          </View>
        </View>
        <View style={styles.over}>
          <Labelled label={m.composer.componentLabel}>
            <ComponentPicker
              items={items}
              value={fields.component}
              onChange={(component) => change({ component })}
            />
          </Labelled>
        </View>
        <Labelled label={m.composer.titleLabel}>
          <TextBox
            height={44}
            maxLength={160}
            label={m.composer.titleLabel}
            placeholder={m.composer.titlePlaceholder}
            value={fields.title}
            onChangeText={(title) => change({ title })}
          />
        </Labelled>
        <Labelled label={m.composer.bodyLabel}>
          <TextBox
            minHeight={172}
            pad={14}
            leading={24}
            label={m.composer.bodyLabel}
            placeholder={m.composer.bodyPlaceholder}
            value={fields.body}
            onChangeText={(body) => change({ body })}
          />
        </Labelled>
        <Labelled label={m.composer.tagsLabel}>
          <TextBox
            mono
            fontSize={12}
            autoCapitalize="none"
            autoCorrect={false}
            label={m.composer.tagsLabel}
            placeholder={m.composer.tagsPlaceholder}
            value={fields.tags}
            onChangeText={(tags) => change({ tags })}
          />
        </Labelled>
        {error ? (
          <Text accessibilityRole="alert" style={[styles.error, { color: ROSE[500] }]}>
            {error}
          </Text>
        ) : null}
        <View style={styles.actions}>
          <Button size="sm" variant="secondary" label={m.cancelReply} onPress={nav.back} />
          <Button
            size="sm"
            label={m.composer.submit}
            disabled={sending}
            onPress={() => void submit()}
          />
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  page: { gap: 24, paddingHorizontal: 16, paddingTop: 32, paddingBottom: 72 },
  head: { gap: 6 },
  eyebrow: {
    fontFamily: MONO,
    fontSize: 11,
    lineHeight: 16,
    fontWeight: '500',
    letterSpacing: 2.42,
    textTransform: 'uppercase',
  },
  title: { fontSize: 30, lineHeight: 36, fontWeight: '700', letterSpacing: -0.75 },
  lead: { fontSize: 14, lineHeight: 20 },
  form: { gap: 20 },
  over: { zIndex: 10 },
  field: { gap: 6 },
  label: { fontSize: 12, lineHeight: 16, fontWeight: '600' },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  chip: { borderRadius: 999, borderWidth: 1, paddingHorizontal: 14, paddingVertical: 6 },
  chipText: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  error: { fontSize: 12, lineHeight: 16, fontWeight: '500' },
  actions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, paddingTop: 4 },
})
