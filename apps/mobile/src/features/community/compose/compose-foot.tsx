/** Under the text of a new post: what is still missing, then the tools and the button. */
import { StyleSheet, View } from 'react-native'

import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useTheme } from '../../../theme/theme-context'
import { Button } from '../../../ui/controls/button'
import { Text } from '../../../ui/typography/text'
import type { Pictures } from '../media/use-pictures'
import { WritingTools } from '../media/writing-tools'

export function ComposeFoot({
  pictures,
  missing,
  ready,
  sending,
  onEmoji,
  onAttach,
  onSubmit,
}: {
  pictures: Pictures
  missing: string | null
  ready: boolean
  sending: boolean
  onEmoji: (char: string) => void
  /** left out once a component is attached */
  onAttach?: () => void
  onSubmit: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  return (
    <View style={[styles.foot, { borderTopColor: palette.border }]}>
      {missing ? (
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.missing, { color: palette.mutedForeground }]}
        >
          {missing}
        </Text>
      ) : null}
      <View style={styles.actions}>
        <WritingTools pictures={pictures} onEmoji={onEmoji} />
        {onAttach ? (
          <Button
            variant="ghost"
            label={m.composer.attach}
            onPress={onAttach}
            style={styles.attach}
          />
        ) : null}
        <Button
          label={m.composer.submit}
          disabled={!ready}
          loading={sending}
          loadingLabel={m.sending}
          onPress={onSubmit}
          style={styles.submit}
        />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  foot: { gap: 8, borderTopWidth: 1, paddingHorizontal: 12, paddingTop: 10 },
  missing: { paddingHorizontal: 8, fontSize: 13, lineHeight: 18 },
  actions: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  attach: { paddingHorizontal: 8 },
  submit: { marginLeft: 'auto' },
})
