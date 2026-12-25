/** The home hero: drifting bubbles, press dots, pressable heading and the two buttons. */
import { useRef, useState } from 'react'
import { type GestureResponderEvent, type HostInstance, StyleSheet, View } from 'react-native'
import { useSharedValue } from 'react-native-reanimated'

import { useSectionView } from '../../../effects/in-view'
import { DotPress } from '../../../effects/press/dot-press'
import { NO_TOUCH } from '../../../effects/press/press-math'
import { useClock } from '../../../effects/use-clock'
import { useTheme } from '../../../theme/theme-context'
import { HeroActions } from './hero-actions'
import { HeroBubbles } from './hero-bubbles'
import { HeroText } from './hero-text'

export function Hero({
  topInset,
  onOpenCatalog,
  onOpenPricing,
}: {
  topInset: number
  onOpenCatalog: () => void
  onOpenPricing: () => void
}) {
  const { resolved } = useTheme()
  const { onScreen } = useSectionView()
  const clock = useClock(onScreen)
  const touch = useSharedValue<{ x: number; y: number }>(NO_TOUCH)
  const [size, setSize] = useState({ width: 0, height: 0 })

  /* locationX is relative to the touched child, so track from the start point */
  const origin = useSharedValue({ x: 0, y: 0 })
  const root = useRef<HostInstance>(null)
  const begin = (event: GestureResponderEvent) => {
    const { pageX, pageY } = event.nativeEvent
    root.current?.measure((_x, _y, _w, _h, left, top) => {
      origin.value = { x: left, y: top }
      touch.value = { x: pageX - left, y: pageY - top }
    })
  }
  const move = (event: GestureResponderEvent) => {
    const { pageX, pageY } = event.nativeEvent
    touch.value = { x: pageX - origin.value.x, y: pageY - origin.value.y }
  }
  const release = () => {
    touch.value = NO_TOUCH
  }

  return (
    <View
      ref={root}
      style={[styles.hero, { paddingTop: topInset + 104 }]}
      onTouchStart={begin}
      onTouchMove={move}
      onTouchEnd={release}
      onTouchCancel={release}
      onLayout={(event) => {
        const { width, height } = event.nativeEvent.layout
        setSize({ width, height })
      }}
    >
      {size.width > 0 ? (
        <>
          <HeroBubbles
            key={`${Math.round(size.width)}x${Math.round(size.height)}`}
            width={size.width}
            height={size.height}
            clock={clock}
            dark={resolved === 'dark'}
          />
          <DotPress width={size.width} height={size.height} touch={touch} />
        </>
      ) : null}
      <HeroText touch={touch} />
      <HeroActions clock={clock} onOpenCatalog={onOpenCatalog} onOpenPricing={onOpenPricing} />
    </View>
  )
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', gap: 24, paddingBottom: 96, overflow: 'hidden' },
})
