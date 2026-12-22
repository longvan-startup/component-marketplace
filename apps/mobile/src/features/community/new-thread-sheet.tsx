import { useState } from 'react'
import { StyleSheet, Text, TextInput, View } from 'react-native'

import type { ForumCategorySlug } from '../../data/community-fixtures'
import { useLocale } from '../../i18n/locale-context'
import { useTheme } from '../../theme/theme-context'
import { LAYOUT, RADII, SPACING } from '../../theme/tokens'
import { BottomSheet } from '../../ui/bottom-sheet'
import { ScalePressable } from '../../ui/primitives'

interface NewThreadSheetProps {
  visible: boolean
  onClose: () => void
  onPublish: (input: { title: string; body: string; categorySlug: ForumCategorySlug }) => void
}

const PICKABLE: readonly ForumCategorySlug[] = ['help', 'showcase', 'ideas', 'feedback']

export function NewThreadSheet({ visible, onClose, onPublish }: NewThreadSheetProps) {
  const { palette } = useTheme()
  const { t } = useLocale()
  const [categorySlug, setCategorySlug] = useState<ForumCategorySlug>('help')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [error, setError] = useState<string | null>(null)

  const labelFor = (slug: ForumCategorySlug) => {
    if (slug === 'showcase') return t('communityCatShowcase')
    if (slug === 'ideas') return t('communityCatIdeas')
    if (slug === 'feedback') return t('communityCatFeedback')
    return t('communityCatHelp')
  }

  const handlePublish = () => {
    if (title.trim().length < 6 || body.trim().length < 6) {
      setError(t('communityValidationShort'))
      return
    }
    onPublish({ title, body, categorySlug })
    setTitle('')
    setBody('')
    setError(null)
    onClose()
  }

  return (
    <BottomSheet
      visible={visible}
      title={t('communityNewThread')}
      dragHint={t('sheetDragHint')}
      closeLabel={t('close')}
      onClose={onClose}
    >
      <View style={styles.catRow}>
        {PICKABLE.map((slug) => {
          const active = slug === categorySlug
          return (
            <ScalePressable
              key={slug}
              onPress={() => setCategorySlug(slug)}
              accessibilityRole="button"
              accessibilityState={{ selected: active }}
              style={[
                styles.catChip,
                {
                  backgroundColor: active ? palette.primary : palette.muted,
                },
              ]}
            >
              <Text
                style={[
                  styles.catText,
                  { color: active ? palette.primaryForeground : palette.foreground },
                ]}
              >
                {labelFor(slug)}
              </Text>
            </ScalePressable>
          )
        })}
      </View>

      <TextInput
        value={title}
        onChangeText={(value) => {
          setTitle(value)
          if (error) setError(null)
        }}
        placeholder={t('communityThreadTitlePlaceholder')}
        placeholderTextColor={palette.mutedForeground}
        style={[
          styles.titleInput,
          {
            backgroundColor: palette.surface,
            borderColor: error ? palette.danger : palette.border,
            color: palette.foreground,
          },
        ]}
      />

      <TextInput
        value={body}
        onChangeText={(value) => {
          setBody(value)
          if (error) setError(null)
        }}
        placeholder={t('communityThreadBodyPlaceholder')}
        placeholderTextColor={palette.mutedForeground}
        multiline
        style={[
          styles.bodyInput,
          {
            backgroundColor: palette.surface,
            borderColor: error ? palette.danger : palette.border,
            color: palette.foreground,
          },
        ]}
      />

      {error ? <Text style={[styles.errorText, { color: palette.danger }]}>{error}</Text> : null}

      <ScalePressable
        onPress={handlePublish}
        accessibilityRole="button"
        accessibilityLabel={t('communityPublishThread')}
        style={[styles.publishBtn, { backgroundColor: palette.primary }]}
      >
        <Text style={[styles.publishText, { color: palette.primaryForeground }]}>
          {t('communityPublishThread')}
        </Text>
      </ScalePressable>
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  catRow: { flexDirection: 'row', flexWrap: 'wrap', gap: SPACING.sm },
  catChip: {
    minHeight: 38,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.chip,
    alignItems: 'center',
    justifyContent: 'center',
  },
  catText: { fontSize: 13, fontWeight: '700' },
  titleInput: {
    minHeight: LAYOUT.minTapTarget,
    borderRadius: RADII.control,
    borderWidth: 1,
    paddingHorizontal: SPACING.md,
    fontSize: 14,
  },
  bodyInput: {
    minHeight: 108,
    borderRadius: RADII.control,
    borderWidth: 1,
    padding: SPACING.md,
    fontSize: 14,
    textAlignVertical: 'top',
  },
  errorText: { fontSize: 12, fontWeight: '600' },
  publishBtn: {
    minHeight: LAYOUT.minTapTarget,
    borderRadius: RADII.control,
    alignItems: 'center',
    justifyContent: 'center',
  },
  publishText: { fontSize: 14, fontWeight: '700' },
})
