/** Tags of the post. Enter or a comma adds one, tapping a tag takes it off. */
import { useState } from 'react'
import { Pressable, StyleSheet, TextInput, View } from 'react-native'

import { FORUM_LIMITS } from '../../../data/community/types'
import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'

export function TagField({
  tags,
  onAdd,
  onRemove,
}: {
  tags: readonly string[]
  onAdd: (tag: string) => void
  onRemove: (tag: string) => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const c = communityCopy[locale].composer
  const [text, setText] = useState('')
  const commit = (value: string) => {
    onAdd(value)
    setText('')
  }
  /* what follows the last comma is still being typed */
  const type = (value: string) => {
    const comma = value.lastIndexOf(',')
    if (comma >= 0) onAdd(value.slice(0, comma))
    setText(value.slice(comma + 1))
  }
  return (
    <View style={styles.row}>
      {tags.map((tag) => (
        <Pressable
          key={tag}
          onPress={() => onRemove(tag)}
          hitSlop={6}
          accessibilityRole="button"
          accessibilityLabel={c.removeTag(tag)}
        >
          <Text style={[styles.tag, { color: palette.foreground }]}>#{tag}</Text>
        </Pressable>
      ))}
      {tags.length < FORUM_LIMITS.maxThreadTags ? (
        <TextInput
          value={text}
          maxLength={FORUM_LIMITS.maxTagLength}
          placeholder={c.addTag}
          accessibilityLabel={c.addTag}
          placeholderTextColor={palette.mutedForeground}
          cursorColor={palette.primary}
          autoCapitalize="none"
          autoCorrect={false}
          submitBehavior="submit"
          onChangeText={type}
          onSubmitEditing={() => commit(text)}
          onBlur={() => commit(text)}
          style={[styles.input, { color: palette.foreground }]}
        />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', columnGap: 12 },
  tag: { fontSize: 15, lineHeight: 40 },
  input: {
    minWidth: 100,
    flexGrow: 1,
    height: 44,
    padding: 0,
    fontFamily: 'Inter_400Regular',
    fontSize: 15,
  },
})
