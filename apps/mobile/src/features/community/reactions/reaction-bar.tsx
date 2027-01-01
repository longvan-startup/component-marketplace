/** The seven reactions in a row above the button. They rise one after another. */
import { REACTION_EMOJI, REACTION_KINDS, type ReactionKind } from '@marketplace/shared'
import { Modal, Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native'
import Animated, { Easing, useReducedMotion, ZoomIn } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { communityWriting } from '../../../i18n/community/writing'
import { useLocale } from '../../../i18n/locale-context'
import { alpha, BLACK } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'

const FACE = 44
const PAD = 6
const WIDTH = REACTION_KINDS.length * FACE + PAD * 2
const HEIGHT = FACE + PAD * 2
const EDGE = 8
const RISE = ZoomIn.duration(320).easing(Easing.out(Easing.back(2)))

/** Where the button is on the screen. */
export interface Anchor {
  x: number
  y: number
  height: number
}

export function ReactionBar({
  anchor,
  reaction,
  onPick,
  onClose,
}: {
  anchor: Anchor
  reaction: ReactionKind | undefined
  onPick: (kind: ReactionKind) => void
  onClose: () => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityWriting[locale]
  const reduced = useReducedMotion()
  const insets = useSafeAreaInsets()
  const { width } = useWindowDimensions()
  const above = anchor.y - HEIGHT - EDGE
  const top = above > insets.top ? above : anchor.y + anchor.height + EDGE
  const left = Math.max(EDGE, Math.min(anchor.x - EDGE, width - WIDTH - EDGE))
  return (
    <Modal transparent statusBarTranslucent navigationBarTranslucent onRequestClose={onClose}>
      <Pressable
        onPress={onClose}
        accessibilityRole="button"
        accessibilityLabel={m.closeBar}
        style={StyleSheet.absoluteFill}
      />
      <View
        accessibilityLabel={m.reactionBar}
        style={[
          styles.bar,
          {
            top,
            left,
            backgroundColor: palette.surface,
            borderColor: palette.border,
            boxShadow: `0 12px 32px -8px ${alpha(BLACK, 0.35)}`,
          },
        ]}
      >
        {REACTION_KINDS.map((kind, index) => (
          <Animated.View key={kind} entering={reduced ? undefined : RISE.delay(index * 28)}>
            <Pressable
              onPress={() => onPick(kind)}
              accessibilityRole="button"
              accessibilityLabel={m.reactions[kind]}
              accessibilityState={{ selected: reaction === kind }}
              style={({ pressed }) => [
                styles.face,
                reaction === kind && { backgroundColor: palette.muted },
                pressed && styles.pressed,
              ]}
            >
              <Text style={styles.emoji}>{REACTION_EMOJI[kind]}</Text>
            </Pressable>
          </Animated.View>
        ))}
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  bar: {
    position: 'absolute',
    width: WIDTH,
    height: HEIGHT,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: HEIGHT / 2,
    borderWidth: 1,
    paddingHorizontal: PAD - 1,
  },
  face: {
    width: FACE,
    height: FACE,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: FACE / 2,
  },
  pressed: { transform: [{ scale: 1.25 }, { translateY: -6 }] },
  emoji: { fontSize: 27, lineHeight: 36 },
})
