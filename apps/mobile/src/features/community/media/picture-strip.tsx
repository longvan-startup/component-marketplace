/** The pictures that will go out with the text, each with a button to take it out. */
import { ActivityIndicator, Image, Pressable, StyleSheet, View } from 'react-native'

import { communityCopy } from '../../../i18n/community/forum'
import { communityWriting } from '../../../i18n/community/writing'
import { useLocale } from '../../../i18n/locale-context'
import { alpha, BLACK, WHITE } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'
import { HubIcon } from '../parts/hub-icon'
import type { Pictures } from './use-pictures'

const SIDE = 72

export function PictureStrip({ pictures }: { pictures: Pictures }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityWriting[locale]
  const { problem } = pictures
  if (pictures.pictures.length === 0 && !problem) return null
  return (
    <View style={styles.strip}>
      {pictures.pictures.map(({ key, uri, attachment }) => (
        <View key={key} style={[styles.box, { backgroundColor: palette.muted }]}>
          <Image source={{ uri }} style={[styles.image, !attachment && styles.sending]} />
          {attachment ? null : (
            <ActivityIndicator
              accessibilityLabel={m.sendingPicture}
              color={palette.foreground}
              style={StyleSheet.absoluteFill}
            />
          )}
          <Pressable
            onPress={() => pictures.remove(key)}
            hitSlop={8}
            accessibilityRole="button"
            accessibilityLabel={m.removePicture}
            style={styles.remove}
          >
            <HubIcon name="close" color={WHITE} size={12} />
          </Pressable>
        </View>
      ))}
      {problem ? (
        <Text accessibilityRole="alert" style={[styles.problem, { color: palette.danger }]}>
          {problem === 'unreadable' || problem === 'unavailable'
            ? m.pictureProblems[problem]
            : communityCopy[locale].problems[problem]}
        </Text>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  strip: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  box: { width: SIDE, height: SIDE, overflow: 'hidden', borderRadius: 10 },
  image: { width: SIDE, height: SIDE },
  sending: { opacity: 0.4 },
  remove: {
    position: 'absolute',
    top: 4,
    right: 4,
    width: 22,
    height: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 11,
    backgroundColor: alpha(BLACK, 0.6),
  },
  problem: { width: '100%', fontSize: 14, lineHeight: 20 },
})
