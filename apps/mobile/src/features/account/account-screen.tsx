/** The account tab: the web's /account page. */
import { StyleSheet } from 'react-native'
import Animated, { type SharedValue } from 'react-native-reanimated'

import { ScrollProvider } from '../../effects/in-view'
import { useTabScroll } from '../../shell/nav/use-tab-scroll'
import { LAYOUT } from '../../theme/tokens'
import { useKeyboardHeight } from '../../ui/use-keyboard-height'
import { useRevealInput } from '../../ui/use-reveal-input'
import { HelpLinks } from './help-links'
import { ProfileView } from './profile/profile-view'

export function AccountScreen({
  scrollY,
  topInset,
}: {
  scrollY: SharedValue<number>
  topInset: number
}) {
  const keyboard = useKeyboardHeight()
  const scroll = useTabScroll(scrollY)
  useRevealInput(scroll.ref, keyboard)
  return (
    <ScrollProvider value={scrollY}>
      <Animated.ScrollView
        {...scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.page,
          { paddingTop: topInset + 32, paddingBottom: Math.max(LAYOUT.tabBarClearance, keyboard) },
        ]}
      >
        <ProfileView />
        <HelpLinks />
      </Animated.ScrollView>
    </ScrollProvider>
  )
}

const styles = StyleSheet.create({ page: { gap: 32, paddingHorizontal: 16 } })
