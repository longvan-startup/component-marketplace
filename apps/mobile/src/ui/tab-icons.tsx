import { StyleSheet, View, type ViewStyle } from 'react-native'

export type TabIconName = 'explore' | 'catalog' | 'community' | 'account'

interface TabIconProps {
  name: TabIconName
  color: string
  size: number
  stroke: number
}

export function TabGlyph({ name, color, size, stroke }: TabIconProps) {
  const box: ViewStyle = {
    width: size,
    height: size,
    alignItems: 'center',
    justifyContent: 'center',
  }

  if (name === 'explore') {
    return (
      <View style={box}>
        <View
          style={{
            width: size * 0.85,
            height: size * 0.85,
            borderRadius: size,
            borderWidth: stroke,
            borderColor: color,
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <View
            style={{
              width: size * 0.28,
              height: size * 0.28,
              borderRadius: 2,
              backgroundColor: color,
              transform: [{ rotate: '45deg' }],
            }}
          />
        </View>
      </View>
    )
  }

  if (name === 'catalog') {
    const cell = size * 0.34
    const gap = size * 0.12
    const filled: ViewStyle = {
      width: cell,
      height: cell,
      borderRadius: 2.5,
      backgroundColor: color,
    }
    const outline: ViewStyle = {
      width: cell,
      height: cell,
      borderRadius: 2.5,
      borderWidth: stroke,
      borderColor: color,
    }
    return (
      <View style={[box, { gap }]}>
        <View style={[styles.row, { gap }]}>
          <View style={filled} />
          <View style={outline} />
        </View>
        <View style={[styles.row, { gap }]}>
          <View style={outline} />
          <View style={filled} />
        </View>
      </View>
    )
  }

  if (name === 'community') {
    return (
      <View style={box}>
        <View
          style={{
            width: size * 0.85,
            height: size * 0.68,
            borderRadius: 5,
            borderWidth: stroke,
            borderColor: color,
            justifyContent: 'center',
            paddingHorizontal: 3,
            gap: 2.5,
          }}
        >
          <View style={{ width: '75%', height: stroke, backgroundColor: color }} />
          <View style={{ width: '48%', height: stroke, backgroundColor: color }} />
        </View>
      </View>
    )
  }

  return (
    <View style={[box, { gap: 2 }]}>
      <View
        style={{
          width: size * 0.36,
          height: size * 0.36,
          borderRadius: size,
          borderWidth: stroke,
          borderColor: color,
        }}
      />
      <View
        style={{
          width: size * 0.72,
          height: size * 0.34,
          borderTopLeftRadius: size * 0.36,
          borderTopRightRadius: size * 0.36,
          borderWidth: stroke,
          borderBottomWidth: 0,
          borderColor: color,
        }}
      />
    </View>
  )
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row' },
})
