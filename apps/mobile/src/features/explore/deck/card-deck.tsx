/**
 * Cards that cover each other: a card is a little taller than its drawing and the
 * top of the next one shows under it. A card stops below the top of the screen and
 * the next one slides up over it, while the card under it shrinks, turns and leans
 * back. With reduced motion or on a short screen it is a plain column.
 */
import { type ReactNode, useState } from 'react'
import { Platform, StyleSheet, View } from 'react-native'
import Animated, {
  type SharedValue,
  useAnimatedStyle,
  useDerivedValue,
  useReducedMotion,
  useSharedValue,
} from 'react-native-reanimated'
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context'

import { useScrollY, useSectionView } from '../../../effects/in-view'
import { useTheme } from '../../../theme/theme-context'
import { LAYOUT } from '../../../theme/tokens'
import { Text } from '../../../ui/typography/text'
import { coveredPose, coveredShare, VIEW_DISTANCE } from './deck-math'

const MIN_SCREEN = 560
const GAP = 24
const STOP_RATIO = 0.2
/* a little taller than the drawing, so the stage has no empty space around it */
const CARD_HEIGHT = 432
/* the floating tab bar, its distance to the edge and some air above it */
const BAR = LAYOUT.tabBarHeight + (Platform.OS === 'ios' ? 24 : 14) + 12
/* the widest drawing with room to jump, and what the card takes beside its stage */
const ART_WIDTH = 232
const SIDES = 64

/** The narrower drawings have room to grow more. */
export function narrowZoom(zoom: number): number {
  return zoom > 1 ? zoom * 1.2 : 1
}

export interface DeckCard {
  id: string
  /** `zoom` enlarges the drawing, 1 in a plain column; the root needs `flexGrow: 1` */
  content: (zoom: number) => ReactNode
}

export function CardDeck({
  title,
  gap,
  cards,
}: {
  title: string
  gap: number
  cards: readonly DeckCard[]
}) {
  const { palette } = useTheme()
  const { width, height } = useSafeAreaFrame()
  const insets = useSafeAreaInsets()
  const reduced = useReducedMotion()
  const scrollY = useScrollY()
  const { top } = useSectionView()
  /* top of the list inside the section */
  const listTop = useSharedValue(0)
  const [tallest, setTallest] = useState(0)
  const stop = Math.max(insets.top + 24, height * STOP_RATIO)
  const tall = Math.max(tallest, Math.min(CARD_HEIGHT, height - stop - BAR))
  const step = tall + GAP
  const zoom = Math.min(1.7, Math.max(1.1, (width - SIDES) / ART_WIDTH))
  const plain = reduced || height < MIN_SCREEN

  return (
    <View style={{ gap }}>
      <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
        {title}
      </Text>
      <View
        style={{ gap: GAP }}
        onLayout={(event) => {
          listTop.value = event.nativeEvent.layout.y
        }}
      >
        {cards.map((card, index) =>
          plain ? (
            <View key={card.id}>{card.content(1)}</View>
          ) : (
            <StoppingCard
              key={card.id}
              index={index}
              last={cards.length - 1}
              step={step}
              stop={stop}
              scrollY={scrollY}
              sectionTop={top}
              listTop={listTop}
              minHeight={tall}
              onHeight={(size) => setTallest((now) => Math.max(now, size))}
            >
              {card.content(zoom)}
            </StoppingCard>
          ),
        )}
      </View>
    </View>
  )
}

function StoppingCard({
  index,
  last,
  step,
  stop,
  scrollY,
  sectionTop,
  listTop,
  minHeight,
  onHeight,
  children,
}: {
  index: number
  last: number
  /** distance between the tops of two cards */
  step: number
  /** where the cards stop, from the top of the screen */
  stop: number
  scrollY: SharedValue<number>
  sectionTop: SharedValue<number>
  listTop: SharedValue<number>
  minHeight: number
  onHeight: (height: number) => void
  children: ReactNode
}) {
  const past = useDerivedValue(() =>
    sectionTop.value < 0
      ? 0
      : scrollY.value + stop - sectionTop.value - listTop.value - index * step,
  )
  /* held in place until the last card has arrived, then all of them leave */
  const hold = useAnimatedStyle(() => ({
    transform: [{ translateY: Math.min(Math.max(0, past.value), (last - index) * step) }],
  }))
  const bend = useAnimatedStyle(() => {
    const pose = coveredPose(index < last ? coveredShare(past.value, step) : 0)
    return {
      transform: [
        { translateY: pose.drop },
        { perspective: step * VIEW_DISTANCE },
        { rotate: `${pose.rotate}deg` },
        { rotateX: `${pose.lean}deg` },
        { scale: pose.scale },
      ],
    }
  })
  /* Two views on purpose. iOS sorts neighbours by depth, so a leaning card would
     come out in front of the next one; inside its own flat view it stays behind. */
  return (
    <Animated.View
      onLayout={(event) => onHeight(event.nativeEvent.layout.height)}
      style={[{ zIndex: index }, hold]}
    >
      <Animated.View style={[styles.card, { minHeight }, bend]}>{children}</Animated.View>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  title: { fontSize: 24, lineHeight: 32, fontWeight: '600', letterSpacing: -0.6 },
  card: { transformOrigin: 'top' },
})
