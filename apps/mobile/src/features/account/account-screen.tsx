/** The account tab: the web's /account page. */
import { StyleSheet, View } from 'react-native'
import Animated, { type SharedValue } from 'react-native-reanimated'
import { useSafeAreaFrame } from 'react-native-safe-area-context'

import { ScrollProvider } from '../../effects/in-view'
import { useTabScroll } from '../../shell/nav/use-tab-scroll'
import { Footer } from '../../ui/footer/footer'
import { useKeyboardHeight } from '../../ui/use-keyboard-height'
import { useRevealInput } from '../../ui/use-reveal-input'
import { ProfileView } from './profile/profile-view'

export function AccountScreen({
  scrollY,
  topInset,
}: {
  scrollY: SharedValue<number>
  topInset: number
}) {
  const { height } = useSafeAreaFrame()
  const keyboard = useKeyboardHeight()
  const scroll = useTabScroll(scrollY)
  useRevealInput(scroll.ref, keyboard)
  return (
    <ScrollProvider value={scrollY}>
      <Animated.ScrollView
        {...scroll}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: topInset, paddingBottom: keyboard }}
      >
        <View style={[styles.page, { minHeight: height - topInset }]}>
          <ProfileView />
        </View>
        <Footer />
      </Animated.ScrollView>
    </ScrollProvider>
  )
}

const styles = StyleSheet.create({ page: { paddingHorizontal: 16, paddingVertical: 32 } })
