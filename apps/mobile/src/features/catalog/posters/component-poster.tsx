/** The poster of one component, by slug. Unknown slugs get the plain specimen. */
import type { CatalogComponent } from '@marketplace/shared'
import { LinearGradient } from 'expo-linear-gradient'
import type { ReactNode } from 'react'
import { StyleSheet, View } from 'react-native'
import type { SharedValue } from 'react-native-reanimated'

import { alpha, BLACK, ZINC } from '../../../theme/scale'
import { FlapPoster, OtpPoster, VaultPoster } from './board-posters'
import { BarsPoster } from './charts/bars-poster'
import { BookPoster } from './charts/book-poster'
import { CandlePoster } from './charts/candle-poster'
import { ButtonsPoster, TactilePoster } from './control-posters'
import { PaperPoster, RulerPoster } from './crafts/paper-posters'
import { VinylPoster } from './crafts/vinyl-poster'
import { FilesPoster, HoldPoster, KnobPoster } from './hardware-posters'
import { MetalPoster, PlainPoster } from './metal-posters'
import { AccordionPoster, GlassPoster, StonePoster } from './photo-posters'
import { PosterClockProvider } from './poster-kit'
import { CubePoster } from './scenes/cube-poster'
import { EarthPoster } from './scenes/earth-poster'
import { CurtainPoster, InkPoster } from './scenes/ink-posters'
import { PondPoster } from './scenes/pond-poster'

const POSTERS: Record<string, () => ReactNode> = {
  'glass-bubble': GlassPoster,
  'image-accordion': AccordionPoster,
  'stone-skip': StonePoster,
  'vinyl-sleeve': VinylPoster,
  'vernier-ruler': RulerPoster,
  'paper-fold': PaperPoster,
  'command-vault': VaultPoster,
  'split-flap': FlapPoster,
  'market-candle-chart': CandlePoster,
  'metallic-card': MetalPoster,
  'sand-earth-globe': EarthPoster,
  'glyph-morph-cube': CubePoster,
  'still-pond-ripple': PondPoster,
  'fluid-ink-ribbon': InkPoster,
  'mono-color-curtain': CurtainPoster,
  'kinetic-otp-vault': OtpPoster,
  'tactile-controls': TactilePoster,
  'sculpted-buttons': ButtonsPoster,
  'rotary-knob': KnobPoster,
  'hold-to-confirm': HoldPoster,
  'live-order-book': BookPoster,
  'spring-file-stack': FilesPoster,
}

export function ComponentPoster({
  item,
  clock = null,
  inset = 'overlay',
  shade = false,
}: {
  item: Pick<CatalogComponent, 'slug' | 'category' | 'latestVersion'>
  /** drives the loops; leave it out for a still poster */
  clock?: SharedValue<number> | null
  inset?: 'overlay' | 'flush'
  /** darkens the top edge, for the pills on catalog cards */
  shade?: boolean
}) {
  const Poster = POSTERS[item.slug]
  return (
    <PosterClockProvider value={clock}>
      <View pointerEvents="none" style={styles.stage}>
        {item.slug === 'stacked-bars' ? (
          <BarsPoster inset={inset} />
        ) : Poster ? (
          <Poster />
        ) : (
          <PlainPoster item={item} />
        )}
        {shade ? (
          <LinearGradient colors={[alpha(BLACK, 0.6), alpha(BLACK, 0)]} style={styles.top} />
        ) : null}
      </View>
    </PosterClockProvider>
  )
}

const styles = StyleSheet.create({
  stage: { ...StyleSheet.absoluteFill, overflow: 'hidden', backgroundColor: ZINC[950] },
  top: { position: 'absolute', left: 0, right: 0, top: 0, height: 64 },
})
