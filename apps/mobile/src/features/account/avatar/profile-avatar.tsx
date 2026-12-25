/** The hero avatar and the button that opens the photo editor. */
import type { AuthUser } from '@marketplace/shared'
import { useCallback, useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, {
  type EntryAnimationsValues,
  useReducedMotion,
  withTiming,
} from 'react-native-reanimated'

import { elasticOut } from '../../../effects/timeline'
import { account } from '../../../i18n/account/account'
import { useLocale } from '../../../i18n/locale-context'
import { useSession } from '../../../shell/session/session-context'
import { ScalePressable } from '../../../ui/primitives'
import { UserAvatar } from '../../../ui/user-avatar'
import { LightRing, RING_SIZE } from '../account-motion'
import { AvatarBurst } from './avatar-burst'
import { AvatarDialog } from './avatar-dialog'

const FACE = 64

/* the new face springs in, with the web's elastic.out(1, 0.5) */
function springIn(_values: EntryAnimationsValues) {
  'worklet'
  const easing = (p: number) => {
    'worklet'
    return elasticOut(p, 0.5)
  }
  return {
    initialValues: { transform: [{ scale: 0.6 }] },
    animations: { transform: [{ scale: withTiming(1, { duration: 900, easing }) }] },
  }
}

export function ProfileAvatar({ user }: { user: AuthUser }) {
  const { locale } = useLocale()
  const m = account[locale]
  const reduced = useReducedMotion()
  const { patchUser } = useSession()
  const [open, setOpen] = useState(false)
  /* counts saves; each one replays the burst */
  const [saves, setSaves] = useState(0)
  const onSaved = useCallback(
    (image: string | null) => {
      patchUser({ image })
      setSaves((count) => count + 1)
    },
    [patchUser],
  )
  const onClosed = useCallback(() => setOpen(false), [])
  const celebrate = saves > 0 && !reduced

  return (
    <View style={styles.frame}>
      <LightRing />
      {celebrate ? <AvatarBurst key={`burst-${saves}`} /> : null}
      <ScalePressable
        onPress={() => setOpen(true)}
        accessibilityRole="button"
        accessibilityLabel={m.avatarChange}
      >
        <Animated.View key={`face-${saves}`} entering={celebrate ? springIn : undefined}>
          <UserAvatar user={user} size={FACE} />
        </Animated.View>
      </ScalePressable>
      {open ? (
        <AvatarDialog hasPhoto={Boolean(user.image)} onSaved={onSaved} onClosed={onClosed} />
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  frame: { width: RING_SIZE, height: RING_SIZE, alignItems: 'center', justifyContent: 'center' },
})
