/** Pictures at full size on black. Swipe for the next one, tap the cross or go back to leave. */
import type { CommunityAttachment } from '@marketplace/shared'
import { useState } from 'react'
import {
  FlatList,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  useWindowDimensions,
  View,
} from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { communityWriting } from '../../../i18n/community/writing'
import { useLocale } from '../../../i18n/locale-context'
import { alpha, BLACK, WHITE } from '../../../theme/scale'
import { HubIcon } from '../parts/hub-icon'

export function PictureViewer({
  pictures,
  startAt,
  onClose,
}: {
  pictures: readonly CommunityAttachment[]
  startAt: number
  onClose: () => void
}) {
  const { locale } = useLocale()
  const m = communityWriting[locale]
  const insets = useSafeAreaInsets()
  const { width, height } = useWindowDimensions()
  const [at, setAt] = useState(startAt)
  return (
    <Modal
      transparent
      animationType="fade"
      statusBarTranslucent
      navigationBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.room}>
        <FlatList
          horizontal
          pagingEnabled
          data={pictures}
          keyExtractor={({ id }) => id}
          initialScrollIndex={startAt}
          getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
          showsHorizontalScrollIndicator={false}
          onScroll={({ nativeEvent }) => setAt(Math.round(nativeEvent.contentOffset.x / width))}
          scrollEventThrottle={32}
          renderItem={({ item, index }) => (
            <View style={{ width, height, justifyContent: 'center' }}>
              <Image
                accessibilityLabel={m.picture(index + 1, pictures.length)}
                source={{ uri: item.url }}
                resizeMode="contain"
                style={{ width, height: height - insets.top - insets.bottom - 96 }}
              />
            </View>
          )}
        />
        <Pressable
          onPress={onClose}
          hitSlop={8}
          accessibilityRole="button"
          accessibilityLabel={m.closePicture}
          style={[styles.close, { top: insets.top + 8 }]}
        >
          <HubIcon name="close" color={WHITE} size={18} />
        </Pressable>
        {pictures.length > 1 ? (
          <Text style={[styles.count, { bottom: insets.bottom + 16 }]}>
            {Math.min(at, pictures.length - 1) + 1}/{pictures.length}
          </Text>
        ) : null}
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  room: { flex: 1, backgroundColor: BLACK },
  close: {
    position: 'absolute',
    right: 12,
    width: 44,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 22,
    backgroundColor: alpha(WHITE, 0.14),
  },
  count: {
    position: 'absolute',
    left: 0,
    right: 0,
    textAlign: 'center',
    fontSize: 14,
    lineHeight: 20,
    color: WHITE,
  },
})
