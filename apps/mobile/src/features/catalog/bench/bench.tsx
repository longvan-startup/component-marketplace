/** Component popup: live stage, tuning, code and details over a dark backdrop. */
import type { CatalogComponent } from '@marketplace/shared'
import { useCallback, useMemo, useRef, useState } from 'react'
import { Pressable, ScrollView, StyleSheet, View } from 'react-native'
import Animated from 'react-native-reanimated'
import { useSafeAreaFrame, useSafeAreaInsets } from 'react-native-safe-area-context'

import { defaultValues, demoGuide, demoKnobs } from '../../../data/web-copy/demo'
import { benchCopy } from '../../../i18n/catalog/bench'
import { useLocale } from '../../../i18n/locale-context'
import { alpha, BLACK, VIOLET } from '../../../theme/scale'
import { useTheme } from '../../../theme/theme-context'
import { BenchHeader } from './bench-header'
import { BenchStage } from './bench-stage'
import { BenchTabs, type BenchView } from './bench-tabs'
import { CodePanel } from './code/code-panel'
import type { SourceAccess } from './code/source-files'
import { DeprecationNotice } from './deprecation-notice'
import { Details } from './details'
import { TunePanel } from './tune/tune-panel'
import { type OriginRect, useBenchMotion } from './use-bench-motion'

const GAP = 10

export interface BenchTarget {
  item: CatalogComponent
  origin: OriginRect | null
}

interface BenchProps {
  target: BenchTarget
  saved: boolean
  access: SourceAccess
  onToggleSave: (slug: string) => void
  onSelectTag: (tag: string) => void
  onOpenCommunity: (slug: string) => void
  onOpenSecurity: () => void
  onClosed: () => void
}

export function Bench(props: BenchProps) {
  const { item, origin } = props.target
  const { palette, resolved } = useTheme()
  const { locale } = useLocale()
  const m = benchCopy[locale].popup
  const { width, height } = useSafeAreaFrame()
  /* clear of the clock, the camera cutout and the home bar */
  const insets = useSafeAreaInsets()
  const top = Math.max(GAP, insets.top)
  const bottom = Math.max(GAP, insets.bottom)
  const [opened, setOpened] = useState(false)
  const leave = useRef<(() => void) | null>(null)
  const { onClosed } = props
  const finish = useCallback(() => {
    onClosed()
    leave.current?.()
  }, [onClosed])
  const motion = useBenchMotion(
    origin,
    useCallback(() => setOpened(true), []),
    finish,
  )
  /* navigation waits until the popup has shrunk back into its card */
  const closeThen = (next: () => void) => {
    leave.current = next
    motion.close()
  }

  const knobs = useMemo(() => demoKnobs(item.slug, locale), [item.slug, locale])
  const defaults = useMemo(() => defaultValues(knobs ?? []), [knobs])
  const [values, setValues] = useState(defaults)
  const [view, setView] = useState<BenchView>('preview')
  const [stageTheme, setStageTheme] = useState<'dark' | 'light'>(resolved)
  const [touchingStage, setTouchingStage] = useState(false)
  const guide = demoGuide(item.slug, locale)
  const dirty = Object.keys(defaults).some((key) => values[key] !== defaults[key])
  const access = {
    ...props.access,
    onSignIn: () => closeThen(props.access.onSignIn),
    onOpenPricing: () => closeThen(props.access.onOpenPricing),
  }

  return (
    <View
      style={[StyleSheet.absoluteFill, styles.layer, { paddingTop: top, paddingBottom: bottom }]}
      accessibilityViewIsModal
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          { backgroundColor: alpha(palette.stage, 0.8) },
          motion.scrimStyle,
        ]}
      >
        <Pressable
          style={StyleSheet.absoluteFill}
          onPress={motion.close}
          accessibilityRole="button"
          accessibilityLabel={m.close}
        />
      </Animated.View>
      <Animated.View
        onLayout={motion.onLayout}
        style={[
          styles.dialog,
          {
            maxHeight: height - top - bottom,
            backgroundColor: palette.surface,
            borderColor: alpha(palette.primary, 0.3),
            maxWidth: Math.min(600, width - 38),
          },
          motion.dialogStyle,
        ]}
      >
        <ScrollView
          scrollEnabled={!touchingStage}
          nestedScrollEnabled
          showsVerticalScrollIndicator={false}
        >
          <BenchHeader
            item={item}
            saved={props.saved}
            stageTheme={knobs ? stageTheme : null}
            tabs={
              knobs ? <BenchTabs view={view} hasCode={guide !== null} onChange={setView} /> : null
            }
            onToggleSave={() => props.onToggleSave(item.slug)}
            onToggleTheme={() => setStageTheme((theme) => (theme === 'dark' ? 'light' : 'dark'))}
            onOpenCommunity={() => closeThen(() => props.onOpenCommunity(item.slug))}
            onClose={motion.close}
          />
          <DeprecationNotice item={item} />
          {knobs ? (
            <View
              onTouchStart={() => setTouchingStage(true)}
              onTouchEnd={() => setTouchingStage(false)}
              onTouchCancel={() => setTouchingStage(false)}
              style={[
                styles.stage,
                {
                  height: Math.min(500, height * 0.62),
                  backgroundColor: alpha(palette.background, 0.4),
                },
              ]}
            >
              {view === 'code' && guide ? (
                <CodePanel
                  item={item}
                  guide={guide}
                  access={access}
                  onOpenSecurity={() => closeThen(props.onOpenSecurity)}
                />
              ) : (
                <BenchStage
                  slug={item.slug}
                  opened={opened}
                  values={values}
                  playing={view === 'animate'}
                  stageTheme={stageTheme}
                />
              )}
            </View>
          ) : null}
          <TunePanel
            item={item}
            knobs={knobs}
            values={values}
            dirty={dirty}
            onChange={(key, value) => setValues((current) => ({ ...current, [key]: value }))}
            onReset={() => setValues(defaults)}
          />
          <Details item={item} onSelectTag={(tag) => closeThen(() => props.onSelectTag(tag))} />
        </ScrollView>
      </Animated.View>
    </View>
  )
}

const styles = StyleSheet.create({
  layer: {
    zIndex: 80,
    elevation: 80,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: GAP,
  },
  dialog: {
    width: '100%',
    borderRadius: 28,
    borderWidth: 1,
    overflow: 'hidden',
    boxShadow: `0 32px 90px ${alpha(BLACK, 0.6)}, 0 0 0 1px ${alpha(VIOLET[500], 0.18)}`,
  },
  stage: { padding: 12 },
})
