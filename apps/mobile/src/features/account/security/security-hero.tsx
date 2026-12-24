/** Head of the security page: the way back, a shield in the ring of light, title and intro. */
import { LinearGradient } from 'expo-linear-gradient'
import { Pressable, StyleSheet, View } from 'react-native'

import { account } from '../../../i18n/account/account'
import { useLocale } from '../../../i18n/locale-context'
import { useNav } from '../../../shell/nav/nav-context'
import { VIOLET } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { LuvaIcon } from '../../../ui/icons'
import { StrokeIcon } from '../../../ui/stroke-icon'
import { Text } from '../../../ui/typography/text'
import { LightRing, RING_SIZE } from '../account-motion'
import { HeroFrame } from '../profile/hero-frame'

export function SecurityHero() {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const nav = useNav()
  const m = account[locale]
  const muted = { color: palette.mutedForeground }
  return (
    <HeroFrame paddingY={40}>
      <View style={styles.content}>
        <Pressable
          accessibilityRole="link"
          hitSlop={12}
          onPress={() => nav.goTab('account')}
          style={styles.back}
        >
          <LuvaIcon name="chevron-left" color={palette.mutedForeground} size={16} />
          <Text style={[styles.text, muted]}>{m.backToAccount}</Text>
        </Pressable>
        <View style={styles.row}>
          <View style={styles.ring}>
            <LightRing />
            <LinearGradient
              colors={[VIOLET[600], VIOLET[400]]}
              start={{ x: 0, y: 1 }}
              end={{ x: 1, y: 0 }}
              style={styles.disc}
            >
              <StrokeIcon name="shield" color={palette.primaryForeground} size={28} />
            </LinearGradient>
          </View>
          <View style={styles.words}>
            <Text accessibilityRole="header" style={[styles.title, { color: palette.foreground }]}>
              {m.title}
            </Text>
            <Text style={[styles.text, muted]}>{m.securityIntro}</Text>
          </View>
        </View>
      </View>
    </HeroFrame>
  )
}

const styles = StyleSheet.create({
  content: { gap: 20 },
  back: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', gap: 4 },
  text: { fontSize: 14, lineHeight: 20 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 20 },
  ring: { width: RING_SIZE, height: RING_SIZE, alignItems: 'center', justifyContent: 'center' },
  disc: {
    width: 64,
    height: 64,
    borderRadius: 32,
    alignItems: 'center',
    justifyContent: 'center',
  },
  words: { flex: 1, gap: 6 },
  title: { fontSize: 22, lineHeight: 27.5, fontWeight: '600' },
})
