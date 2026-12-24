/** The editable name: a save button once it changed, and a check that pops in after. */
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'
import Animated, {
  type EntryAnimationsValues,
  FadeInRight,
  withTiming,
} from 'react-native-reanimated'

import { NAME_MAX, nameProblem } from '../../../data/account/name-rule'
import { backOut } from '../../../effects/timeline'
import { account } from '../../../i18n/account/account'
import { useLocale } from '../../../i18n/locale-context'
import { useSession } from '../../../shell/session/session-context'
import { useTheme } from '../../../theme/theme-context'
import { Button } from '../../../ui/controls/button'
import { TextField } from '../../../ui/controls/form/field'
import { StrokeIcon } from '../../../ui/stroke-icon'
import { Text } from '../../../ui/typography/text'

const POP = {
  duration: 500,
  easing: (p: number) => {
    'worklet'
    return backOut(p, 3)
  },
}

function popIn(_values: EntryAnimationsValues) {
  'worklet'
  return {
    initialValues: { opacity: 0, transform: [{ scale: 0.75 }] },
    animations: { opacity: withTiming(1, POP), transform: [{ scale: withTiming(1, POP) }] },
  }
}

export function ProfileNameField({ name }: { name: string }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = account[locale]
  const { source, patchUser } = useSession()
  const [draft, setDraft] = useState(name)
  const [state, setState] = useState<'idle' | 'busy' | 'saved'>('idle')
  const [problem, setProblem] = useState<string>()
  const dirty = draft.trim() !== name.trim()

  const save = async () => {
    if (!dirty || state === 'busy') return
    const issue = nameProblem(draft)
    if (issue) return setProblem(issue === 'empty' ? m.nameEmpty : m.nameTooLong)
    const next = draft.trim()
    setState('busy')
    setProblem(undefined)
    try {
      await source.updateUser({ name: next })
      patchUser({ name: next })
      setDraft(next)
      setState('saved')
    } catch {
      setProblem(m.nameFailed)
      setState('idle')
    }
  }

  return (
    <View style={styles.form}>
      <TextField
        label={m.nameLabel}
        value={draft}
        error={problem}
        maxLength={NAME_MAX + 20}
        autoComplete="name"
        returnKeyType="done"
        onSubmitEditing={() => void save()}
        onChangeText={(value) => {
          setDraft(value)
          setProblem(undefined)
          if (state === 'saved') setState('idle')
        }}
      />
      {dirty ? (
        <Animated.View entering={FadeInRight.duration(300)}>
          <Button
            label={m.nameSave}
            loading={state === 'busy'}
            onPress={() => void save()}
            style={styles.save}
          />
        </Animated.View>
      ) : null}
      {state === 'saved' && !dirty ? (
        <Animated.View entering={popIn} accessibilityLiveRegion="polite" style={styles.done}>
          <StrokeIcon name="check" color={palette.accent} size={16} />
          <Text style={[styles.doneText, { color: palette.accent }]}>{m.nameSaved}</Text>
        </Animated.View>
      ) : null}
    </View>
  )
}

const styles = StyleSheet.create({
  form: { gap: 8 },
  save: { height: 44 },
  done: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    transformOrigin: 'left',
  },
  doneText: { fontSize: 14, lineHeight: 20 },
})
