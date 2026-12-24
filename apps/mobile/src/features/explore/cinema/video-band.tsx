/** Full-width studio reel that plays while visible, with a pause button. */
import { LinearGradient } from 'expo-linear-gradient'
import { useVideoPlayer, VideoView } from 'expo-video'
import { useEffect, useState } from 'react'
import { Image, StyleSheet, View } from 'react-native'
import { useReducedMotion } from 'react-native-reanimated'

import { useSectionView } from '../../../effects/in-view'
import { useLocale } from '../../../i18n/locale-context'
import { alpha, NIGHT, WHITE, ZINC } from '../../../theme/scale'
import { LuvaIcon } from '../../../ui/icons'
import { ScalePressable } from '../../../ui/primitives'
import { WEB_BASE_URL } from '../../../web-url'

const REEL = `${WEB_BASE_URL}/home/studio-reel.mp4`
const POSTER = { uri: `${WEB_BASE_URL}/home/studio-reel-poster.jpg` }

function Reel({ playing }: { playing: boolean }) {
  const { t } = useLocale()
  const [started, setStarted] = useState(false)
  const player = useVideoPlayer(REEL, (instance) => {
    instance.loop = true
    instance.muted = true
  })
  useEffect(() => {
    if (playing) player.play()
    else player.pause()
  }, [player, playing])

  return (
    <>
      <VideoView
        player={player}
        nativeControls={false}
        contentFit="contain"
        surfaceType="textureView"
        accessibilityLabel={t('videoLabel')}
        onFirstFrameRender={() => setStarted(true)}
        style={StyleSheet.absoluteFill}
      />
      {started ? null : <Image source={POSTER} style={StyleSheet.absoluteFill} />}
    </>
  )
}

export function VideoBand() {
  const { t } = useLocale()
  const { near, onScreen } = useSectionView()
  const reduced = useReducedMotion()
  const [paused, setPaused] = useState(reduced)

  return (
    <View style={styles.band}>
      <View style={styles.frame}>
        {near ? <Reel playing={onScreen && !paused} /> : null}
        <LinearGradient
          pointerEvents="none"
          colors={[NIGHT.video, alpha(NIGHT.video, 0)]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.edge, styles.left]}
        />
        <LinearGradient
          pointerEvents="none"
          colors={[alpha(NIGHT.video, 0), NIGHT.video]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.edge, styles.right]}
        />
        <ScalePressable
          onPress={() => setPaused((value) => !value)}
          accessibilityRole="button"
          accessibilityLabel={t(paused ? 'videoPlay' : 'videoPause')}
          style={styles.button}
        >
          <LuvaIcon name={paused ? 'play' : 'pause'} color={WHITE} size={16} />
        </ScalePressable>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  band: {
    overflow: 'hidden',
    backgroundColor: NIGHT.video,
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: alpha(WHITE, 0.1),
  },
  frame: { width: '100%', aspectRatio: 16 / 9 },
  edge: { position: 'absolute', top: 0, bottom: 0, width: 40 },
  left: { left: 0 },
  right: { right: 0 },
  button: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 44,
    height: 44,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: alpha(WHITE, 0.2),
    backgroundColor: alpha(ZINC[950], 0.75),
    alignItems: 'center',
    justifyContent: 'center',
  },
})
