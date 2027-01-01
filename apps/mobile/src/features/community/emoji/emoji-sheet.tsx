/** The emoji picker as a sheet. The list of emoji loads the first time it opens. */
import { lazy, Suspense } from 'react'
import { StyleSheet, View } from 'react-native'

import { communityWriting } from '../../../i18n/community/writing'
import { useLocale } from '../../../i18n/locale-context'
import { BottomSheet } from '../../../ui/sheet/bottom-sheet'

const EmojiPanel = lazy(() => import('./emoji-panel'))

export function EmojiSheet({
  onPick,
  onClose,
}: {
  onPick: (char: string) => void
  onClose: () => void
}) {
  const { locale } = useLocale()
  const m = communityWriting[locale]
  return (
    <BottomSheet label={m.addEmoji} closeLabel={m.closeEmoji} onClose={onClose}>
      {(close) => (
        <View style={styles.panel}>
          <Suspense fallback={null}>
            <EmojiPanel
              onPick={(char) => {
                onPick(char)
                /* the sheet covers the text, so leave to show where the emoji went */
                close()
              }}
            />
          </Suspense>
        </View>
      )}
    </BottomSheet>
  )
}

const styles = StyleSheet.create({ panel: { height: 380, flexShrink: 1 } })
