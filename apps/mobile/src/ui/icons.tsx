import { View, type ViewStyle } from 'react-native'

import { TabGlyph, type TabIconName } from './tab-icons'

export type IconName = TabIconName | 'copy' | 'check' | 'close' | 'search' | 'upvote'

interface IconProps {
  name: IconName
  color: string
  size?: number
}

export function LuvaIcon({ name, color, size = 20 }: IconProps) {
  const stroke = Math.max(1.75, size * 0.1)

  if (name === 'explore' || name === 'catalog' || name === 'community' || name === 'account') {
    return <TabGlyph name={name} color={color} size={size} stroke={stroke} />
  }

  const box: ViewStyle = {
    width: size,
    height: size,
    alignItems: 'center',
    justifyContent: 'center',
  }

  if (name === 'copy') {
    const sq: ViewStyle = {
      position: 'absolute',
      width: size * 0.56,
      height: size * 0.56,
      borderRadius: 3,
      borderWidth: stroke,
      borderColor: color,
    }
    return (
      <View style={box}>
        <View style={[sq, { top: size * 0.12, right: size * 0.12 }]} />
        <View style={[sq, { bottom: size * 0.12, left: size * 0.12 }]} />
      </View>
    )
  }

  if (name === 'check') {
    return (
      <View style={box}>
        <View
          style={{
            width: size * 0.56,
            height: size * 0.3,
            borderLeftWidth: stroke + 0.4,
            borderBottomWidth: stroke + 0.4,
            borderColor: color,
            transform: [{ rotate: '-45deg' }, { translateY: -1.5 }],
          }}
        />
      </View>
    )
  }

  if (name === 'close') {
    const bar: ViewStyle = {
      position: 'absolute',
      width: size * 0.72,
      height: stroke,
      backgroundColor: color,
      borderRadius: 1,
    }
    return (
      <View style={box}>
        <View style={[bar, { transform: [{ rotate: '45deg' }] }]} />
        <View style={[bar, { transform: [{ rotate: '-45deg' }] }]} />
      </View>
    )
  }

  if (name === 'search') {
    return (
      <View style={box}>
        <View
          style={{
            width: size * 0.58,
            height: size * 0.58,
            borderRadius: size,
            borderWidth: stroke,
            borderColor: color,
            transform: [{ translateX: -1.5 }, { translateY: -1.5 }],
          }}
        />
        <View
          style={{
            position: 'absolute',
            right: size * 0.14,
            bottom: size * 0.18,
            width: size * 0.28,
            height: stroke,
            backgroundColor: color,
            transform: [{ rotate: '45deg' }],
          }}
        />
      </View>
    )
  }

  return (
    <View style={box}>
      <View
        style={{
          width: size * 0.44,
          height: size * 0.44,
          borderTopWidth: stroke,
          borderLeftWidth: stroke,
          borderColor: color,
          transform: [{ rotate: '45deg' }, { translateY: 2 }],
        }}
      />
    </View>
  )
}
