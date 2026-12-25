/**
 * Sign-in, sign-up, forgot and reset password. The logo and the rippling
 * backdrop stay in place while the form under them changes.
 */
import { useEffect, useRef } from 'react'
import { BackHandler, Pressable, ScrollView, StyleSheet, View } from 'react-native'
import { GestureDetector } from 'react-native-gesture-handler'
import Animated, { Easing, SlideInRight, SlideOutRight } from 'react-native-reanimated'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { auth } from '../../i18n/account/auth'
import { useLocale } from '../../i18n/locale-context'
import { useNav } from '../../shell/nav/nav-context'
import type { AuthRoute } from '../../shell/nav/routes'
import { useEdgeBack } from '../../shell/nav/use-edge-back'
import { useTheme } from '../../theme/theme-context'
import { StatusBanner } from '../../ui/controls/status-banner'
import { LanguageToggle } from '../../ui/header/language-toggle'
import { ThemeToggle } from '../../ui/header/theme-toggle'
import { LuvaLogo } from '../../ui/logo/luva-logo'
import { useKeyboardHeight } from '../../ui/use-keyboard-height'
import { type ScrollRef, useRevealInput } from '../../ui/use-reveal-input'
import { AuthBackdrop } from './auth-backdrop'
import { AuthFoot, AuthHeading, RouteFade } from './auth-parts'
import { ForgotPasswordForm, ResetPasswordForm } from './password-forms'
import { SignInForm } from './sign-in-form'
import { SignUpForm } from './sign-up-form'
import { SocialButtons } from './social-buttons'

const EASE = Easing.bezier(0.23, 1, 0.32, 1)

function AuthContent({ route }: { route: AuthRoute }) {
  const { locale } = useLocale()
  const m = auth[locale]
  const nav = useNav()
  switch (route.name) {
    case 'login':
      return (
        <>
          <AuthHeading title={m.login.title} />
          <SignInForm />
          <SocialButtons />
          <AuthFoot
            text={m.login.noAccount}
            link={m.login.register}
            onPress={() => nav.replace({ name: 'register' })}
          />
        </>
      )
    case 'register':
      return (
        <>
          <AuthHeading title={m.register.title} />
          <SignUpForm />
          <SocialButtons />
          <AuthFoot
            text={m.register.haveAccount}
            link={m.register.login}
            onPress={() => nav.replace({ name: 'login' })}
          />
        </>
      )
    case 'forgot':
      return (
        <>
          <AuthHeading title={m.forgot.title} subtitle={m.forgot.subtitle} />
          <ForgotPasswordForm />
          <AuthFoot link={m.forgot.back} onPress={() => nav.replace({ name: 'login' })} />
        </>
      )
    case 'reset':
      return (
        <>
          <AuthHeading title={m.reset.title} />
          {route.token ? (
            <ResetPasswordForm token={route.token} />
          ) : (
            <>
              <StatusBanner variant="error">{m.reset.expired}</StatusBanner>
              <AuthFoot link={m.reset.requestNew} onPress={() => nav.replace({ name: 'forgot' })} />
            </>
          )}
        </>
      )
  }
}

export function AuthScreen({ route }: { route: AuthRoute }) {
  const { palette } = useTheme()
  const { back, goTab } = useNav()
  const edge = useEdgeBack()
  const insets = useSafeAreaInsets()
  const keyboard = useKeyboardHeight()
  const scroll = useRef<ScrollRef>(null)
  useRevealInput(scroll, keyboard)

  useEffect(() => {
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      back()
      return true
    })
    return () => subscription.remove()
  }, [back])

  return (
    <Animated.View
      entering={SlideInRight.duration(320).easing(EASE)}
      exiting={SlideOutRight.duration(220)}
      accessibilityViewIsModal
      style={[StyleSheet.absoluteFill, styles.page]}
    >
      <GestureDetector gesture={edge.gesture}>
        <Animated.View style={[styles.fill, { backgroundColor: palette.surface }, edge.dragStyle]}>
          <ScrollView
            ref={scroll}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{
              paddingTop: insets.top + 64,
              paddingBottom: Math.max(insets.bottom, keyboard) + 48,
            }}
          >
            <View style={[styles.backdrop, { top: 0 }]}>
              <AuthBackdrop />
            </View>
            <View style={styles.panel}>
              <Pressable
                onPress={() => goTab('explore')}
                accessibilityRole="link"
                style={styles.logo}
              >
                <LuvaLogo />
              </Pressable>
              <RouteFade name={route.name}>
                <AuthContent key={route.name} route={route} />
              </RouteFade>
            </View>
          </ScrollView>
          <View style={[styles.bar, { top: insets.top + 6 }]} pointerEvents="box-none">
            <View style={styles.toggles}>
              <LanguageToggle />
              <ThemeToggle />
            </View>
          </View>
        </Animated.View>
      </GestureDetector>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  page: { zIndex: 60, elevation: 60 },
  fill: { flex: 1 },
  backdrop: { position: 'absolute', left: 0, right: 0, height: 460 },
  panel: { width: '100%', maxWidth: 560, alignSelf: 'center', gap: 20, paddingHorizontal: 24 },
  logo: { alignSelf: 'flex-start' },
  bar: {
    position: 'absolute',
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    paddingRight: 16,
  },
  toggles: { flexDirection: 'row', alignItems: 'center', gap: 8 },
})
