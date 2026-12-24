/** Frame of the 404 and error pages: logo, theme switch and dots that dent under the finger. */
import { type ReactNode, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { useSharedValue } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { DotPress } from '../../effects/press/dot-press'
import { NO_TOUCH } from '../../effects/press/press-math'
import { useTheme } from '../../theme/theme-context'
import { ThemeToggle } from '../../ui/header/theme-toggle'
import { LuvaLogo } from '../../ui/logo/luva-logo'

const GRID = { spacing: 24, offset: 12, radius: 1.5 }

export function StatusScreen({ onHome, children }: { onHome: () => void; children: ReactNode }) {
  const { palette } = useTheme()
  const insets = useSafeAreaInsets()
  const touch = useSharedValue<{ x: number; y: number }>(NO_TOUCH)
  const [size, setSize] = useState({ width: 0, height: 0 })
  const release = () => {
    touch.value = NO_TOUCH
  }
  return (
    <View
      accessibilityViewIsModal
      style={[StyleSheet.absoluteFill, styles.page, { backgroundColor: palette.background }]}
      onLayout={(event) => setSize(event.nativeEvent.layout)}
      onTouchStart={({ nativeEvent }) => {
        touch.value = { x: nativeEvent.pageX, y: nativeEvent.pageY }
      }}
      onTouchMove={({ nativeEvent }) => {
        touch.value = { x: nativeEvent.pageX, y: nativeEvent.pageY }
      }}
      onTouchEnd={release}
      onTouchCancel={release}
    >
      {size.width > 0 ? (
        <DotPress width={size.width} height={size.height} touch={touch} grid={GRID} />
      ) : null}
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + 24, paddingBottom: insets.bottom + 24 },
        ]}
      >
        <View style={styles.header}>
          <Pressable onPress={onHome} accessibilityRole="link" accessibilityLabel="Luva UI">
            <LuvaLogo />
          </Pressable>
          <ThemeToggle />
        </View>
        <View style={styles.middle}>{children}</View>
      </ScrollView>
    </View>
  )
}

const styles = StyleSheet.create({
  page: { zIndex: 60, elevation: 60 },
  content: { flexGrow: 1, paddingHorizontal: 16 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  middle: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
})
