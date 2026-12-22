import { Pressable, StyleSheet, Text, View } from 'react-native'

import type { ChatSocketState } from '../../data/chat-realtime'
import { useLocale } from '../../i18n/locale-context'
import { useTheme } from '../../theme/theme-context'
import { LAYOUT, RADII, SPACING } from '../../theme/tokens'
import { ScalePressable } from '../../ui/primitives'

interface CommunityHeaderProps {
  mode: 'forum' | 'chat'
  communityMode: 'live' | 'demo'
  socketState: ChatSocketState
  onNewThread: () => void
  onReconnect: () => void
}

export function CommunityHeader({
  mode,
  communityMode,
  socketState,
  onNewThread,
  onReconnect,
}: CommunityHeaderProps) {
  const { palette } = useTheme()
  const { t } = useLocale()

  const isLive = communityMode === 'live' && socketState === 'live'
  const statusText =
    socketState === 'live'
      ? t('communityLiveStatus')
      : socketState === 'connecting'
        ? t('communityConnectingStatus')
        : t('communityOfflineStatus')

  return (
    <View style={styles.headerRow}>
      <View style={styles.titleBlock}>
        <Text style={[styles.title, { color: palette.foreground }]}>{t('communityTitle')}</Text>
        <View style={styles.statusRow}>
          <View
            style={[
              styles.dot,
              { backgroundColor: isLive ? palette.accent : palette.mutedForeground },
            ]}
          />
          <Text style={[styles.subtitle, { color: palette.mutedForeground }]}>{statusText}</Text>
          {!isLive ? (
            <Pressable onPress={onReconnect} accessibilityRole="button">
              <Text style={[styles.reconnectText, { color: palette.primary }]}>
                {t('communityReconnect')}
              </Text>
            </Pressable>
          ) : null}
        </View>
      </View>
      {mode === 'forum' ? (
        <ScalePressable
          onPress={onNewThread}
          accessibilityRole="button"
          accessibilityLabel={t('communityNewThread')}
          style={[styles.newBtn, { backgroundColor: palette.primary }]}
        >
          <Text style={[styles.newBtnText, { color: palette.primaryForeground }]}>
            {t('communityNewThread')}
          </Text>
        </ScalePressable>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  headerRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: SPACING.sm,
  },
  titleBlock: { flex: 1, gap: 4 },
  title: { fontSize: 24, fontWeight: '800', letterSpacing: -0.4 },
  statusRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 6 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  subtitle: { fontSize: 12, lineHeight: 18 },
  reconnectText: { fontSize: 12, fontWeight: '700' },
  newBtn: {
    minHeight: LAYOUT.minTapTarget,
    paddingHorizontal: SPACING.md,
    borderRadius: RADII.control,
    justifyContent: 'center',
  },
  newBtnText: { fontSize: 12, fontWeight: '700' },
})
