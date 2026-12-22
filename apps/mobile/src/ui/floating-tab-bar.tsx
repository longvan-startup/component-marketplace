import { useEffect, useState } from 'react'
import { Platform, Pressable, StyleSheet, Text, Vibration, View } from 'react-native'
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated'

import { TAB_SPRING } from '../motion/springs'
import { useTheme } from '../theme/theme-context'
import { LAYOUT, RADII, SPACING } from '../theme/tokens'
import { type IconName, LuvaIcon } from './icons'

export type MobileTabId = 'explore' | 'catalog' | 'community' | 'account'

export interface TabDescriptor {
  id: MobileTabId
  label: string
  icon: IconName
  badgeCount?: number
}

interface FloatingTabBarProps {
  tabs: readonly TabDescriptor[]
  activeTab: MobileTabId
  onSelect: (tab: MobileTabId) => void
}

export function FloatingTabBar({ tabs, activeTab, onSelect }: FloatingTabBarProps) {
  const { palette, resolved } = useTheme()
  const [barWidth, setBarWidth] = useState(0)
  const activeIndex = Math.max(
    0,
    tabs.findIndex((tab) => tab.id === activeTab),
  )

  const innerPadding = 6
  const slotWidth = barWidth > 0 ? (barWidth - innerPadding * 2) / tabs.length : 0
  const pillX = useSharedValue(0)

  useEffect(() => {
    if (slotWidth <= 0) return
    pillX.value = withSpring(activeIndex * slotWidth, TAB_SPRING)
  }, [activeIndex, pillX, slotWidth])

  const pillStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: pillX.value }],
  }))

  return (
    <View style={styles.outerWrap} pointerEvents="box-none">
      <View
        onLayout={(event) => setBarWidth(event.nativeEvent.layout.width)}
        style={[
          styles.dock,
          {
            backgroundColor: palette.tabBarBg,
            borderColor: palette.tabBarBorder,
            shadowColor: resolved === 'dark' ? '#000000' : '#18181B',
          },
        ]}
      >
        {slotWidth > 0 ? (
          <Animated.View
            pointerEvents="none"
            style={[
              styles.activePill,
              {
                width: slotWidth,
                backgroundColor: palette.primarySoft,
              },
              pillStyle,
            ]}
          />
        ) : null}

        {tabs.map((tab) => {
          const isActive = tab.id === activeTab
          const tint = isActive ? palette.primary : palette.mutedForeground
          return (
            <Pressable
              key={tab.id}
              onPress={() => {
                if (tab.id !== activeTab && Platform.OS !== 'web') {
                  Vibration.vibrate(8)
                }
                onSelect(tab.id)
              }}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
              accessibilityLabel={tab.label}
              style={styles.tabButton}
            >
              <View style={styles.iconWrap}>
                <LuvaIcon name={tab.icon} color={tint} size={20} />
                {tab.badgeCount && tab.badgeCount > 0 ? (
                  <View
                    style={[
                      styles.unreadDot,
                      { backgroundColor: palette.accent, borderColor: palette.surface },
                    ]}
                  />
                ) : null}
              </View>
              <Text
                numberOfLines={1}
                style={[styles.tabLabel, { color: tint, fontWeight: isActive ? '700' : '500' }]}
              >
                {tab.label}
              </Text>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  outerWrap: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    alignItems: 'center',
    paddingHorizontal: SPACING.lg,
    paddingBottom: Platform.OS === 'ios' ? 24 : 14,
  },
  dock: {
    width: '100%',
    maxWidth: 480,
    height: LAYOUT.tabBarHeight,
    borderRadius: RADII.tabDock,
    borderWidth: 1,
    padding: 6,
    flexDirection: 'row',
    alignItems: 'center',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.14,
    shadowRadius: 20,
    elevation: 10,
  },
  activePill: {
    position: 'absolute',
    left: 6,
    top: 6,
    bottom: 6,
    borderRadius: RADII.tabDock - 6,
  },
  tabButton: {
    flex: 1,
    minHeight: LAYOUT.minTapTarget,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
  },
  iconWrap: {
    position: 'relative',
  },
  unreadDot: {
    position: 'absolute',
    top: -2,
    right: -4,
    width: 8,
    height: 8,
    borderRadius: 4,
    borderWidth: 1.5,
  },
  tabLabel: {
    fontSize: 11,
  },
})
