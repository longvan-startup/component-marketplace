/** Tap to like, tap again to take it back. A long press brings up the other reactions. */
import { REACTION_EMOJI, type ReactionKind } from '@marketplace/shared'
import { type ComponentRef, useRef, useState } from 'react'
import { Text as PlainText, Pressable, StyleSheet, type View } from 'react-native'
import Animated from 'react-native-reanimated'

import { communityWriting } from '../../../i18n/community/writing'
import { useLocale } from '../../../i18n/locale-context'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'
import { HubIcon } from '../parts/hub-icon'
import { usePop } from '../parts/pop'
import { type Anchor, ReactionBar } from './reaction-bar'

const HOLD_MS = 280

export function ReactionButton({
  count,
  reaction,
  named = false,
  onReact,
}: {
  count: number
  reaction: ReactionKind | undefined
  /** shows the name of the reaction in place of the count */
  named?: boolean
  onReact: (kind: ReactionKind | null) => void
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityWriting[locale]
  const ref = useRef<ComponentRef<typeof View>>(null)
  const [anchor, setAnchor] = useState<Anchor | null>(null)
  const { pop, popStyle } = usePop(0.5, 480, 3)
  const ink = reaction ? palette.foreground : palette.mutedForeground
  const name = m.reactions[reaction ?? 'like']

  const choose = (kind: ReactionKind | null) => {
    setAnchor(null)
    onReact(kind)
    pop()
  }
  /* measureInWindow leaves the status bar out on Android, the page position does not */
  const openBar = () =>
    ref.current?.measure((_x, _y, _width, height, x, y) => setAnchor({ x, y, height }))
  return (
    <>
      <Pressable
        ref={ref}
        onPress={() => choose(reaction ? null : 'like')}
        onLongPress={openBar}
        delayLongPress={HOLD_MS}
        hitSlop={4}
        accessibilityRole="button"
        accessibilityLabel={`${name} (${count})`}
        accessibilityState={{ selected: reaction !== undefined }}
        accessibilityActions={[{ name: 'longpress', label: m.reactionBar }]}
        onAccessibilityAction={openBar}
        style={styles.button}
      >
        <Animated.View style={[styles.face, popStyle]}>
          {reaction ? (
            <PlainText style={styles.emoji}>{REACTION_EMOJI[reaction]}</PlainText>
          ) : (
            <HubIcon name="thumb" color={ink} size={17} />
          )}
        </Animated.View>
        <Text style={[styles.text, reaction && styles.strong, { color: ink }]}>
          {named ? name : count}
        </Text>
      </Pressable>
      {anchor ? (
        <ReactionBar
          anchor={anchor}
          reaction={reaction}
          onPick={(kind) => choose(kind === reaction ? null : kind)}
          onClose={() => setAnchor(null)}
        />
      ) : null}
    </>
  )
}

const styles = StyleSheet.create({
  button: { minHeight: 36, flexDirection: 'row', alignItems: 'center', gap: 6 },
  face: { width: 22, height: 24, alignItems: 'center', justifyContent: 'center' },
  emoji: { fontSize: 16, lineHeight: 22 },
  text: { fontSize: 14, lineHeight: 20, fontVariant: ['tabular-nums'] },
  strong: { fontWeight: '500' },
})
