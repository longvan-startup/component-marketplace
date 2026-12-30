/** Localized demo usage guides indexed by component slug. */
import type { DemoGuide } from '../../../features/demo/demo-manifest'
import { commandVaultGuide } from './command-vault'
import { glassBubbleGuide } from './glass-bubble'
import { imageAccordionGuide } from './image-accordion'
import { paperFoldGuide } from './paper-fold'
import { marketCandleGuide } from './pro-pack/market-candle-chart'
import { metallicCardGuide } from './pro-pack/metallic-card'
import { splitFlapGuide } from './split-flap'
import { stackedBarsGuide } from './stacked-bars'
import { stoneSkipGuide } from './stone-skip'
import { vernierRulerGuide } from './vernier-ruler'
import { vinylSleeveGuide } from './vinyl-sleeve'
import { fluidInkRibbonGuide } from './wave1/fluid-ink-ribbon'
import { glyphMorphCubeGuide } from './wave1/glyph-morph-cube'
import { holdToConfirmGuide } from './wave1/hold-to-confirm'
import { kineticOtpVaultGuide } from './wave1/kinetic-otp-vault'
import { monoColorCurtainGuide } from './wave1/mono-color-curtain'
import { rotaryKnobGuide } from './wave1/rotary-knob'
import { sandEarthGlobeGuide } from './wave1/sand-earth-globe'
import { sculptedButtonsGuide } from './wave1/sculpted-buttons'
import { stillPondRippleGuide } from './wave1/still-pond-ripple'
import { tactileControlsGuide } from './wave1/tactile-controls'
import { liveOrderBookGuide } from './wave2/live-order-book'
import { springFileStackGuide } from './wave2/spring-file-stack'
import { balanceVaultCardGuide } from './wave3/balance-vault-card'
import { mangaSpreadReaderGuide } from './wave3/manga-spread-reader'
import { mangaVolumeShelfGuide } from './wave3/manga-volume-shelf'
import { spectrumAudioPlayerGuide } from './wave3/spectrum-audio-player'
import { studioEqMixerGuide } from './wave3/studio-eq-mixer'
import { tactileVolumeSliderGuide } from './wave3/tactile-volume-slider'
import { vietqrTransferPadGuide } from './wave3/vietqr-transfer-pad'
import {
  pixelDissolveGuide,
  pixelMatrixBoardGuide,
  pixelRetroControlsGuide,
  pixelRippleGridGuide,
  pixelSlideStreamGuide,
  pixelWeatherGuide,
} from './wave4/pixel-guides'

const vi: Record<string, DemoGuide> = {
  'glass-bubble': glassBubbleGuide.vi,
  'image-accordion': imageAccordionGuide.vi,
  'stone-skip': stoneSkipGuide.vi,
  'stacked-bars': stackedBarsGuide.vi,
  'vinyl-sleeve': vinylSleeveGuide.vi,
  'vernier-ruler': vernierRulerGuide.vi,
  'paper-fold': paperFoldGuide.vi,
  'command-vault': commandVaultGuide.vi,
  'split-flap': splitFlapGuide.vi,
  'market-candle-chart': marketCandleGuide.vi,
  'metallic-card': metallicCardGuide.vi,
  'sand-earth-globe': sandEarthGlobeGuide.vi,
  'glyph-morph-cube': glyphMorphCubeGuide.vi,
  'still-pond-ripple': stillPondRippleGuide.vi,
  'fluid-ink-ribbon': fluidInkRibbonGuide.vi,
  'mono-color-curtain': monoColorCurtainGuide.vi,
  'kinetic-otp-vault': kineticOtpVaultGuide.vi,
  'tactile-controls': tactileControlsGuide.vi,
  'sculpted-buttons': sculptedButtonsGuide.vi,
  'rotary-knob': rotaryKnobGuide.vi,
  'hold-to-confirm': holdToConfirmGuide.vi,
  'live-order-book': liveOrderBookGuide.vi,
  'spring-file-stack': springFileStackGuide.vi,
  'vietqr-transfer-pad': vietqrTransferPadGuide.vi,
  'balance-vault-card': balanceVaultCardGuide.vi,
  'manga-spread-reader': mangaSpreadReaderGuide.vi,
  'manga-volume-shelf': mangaVolumeShelfGuide.vi,
  'tactile-volume-slider': tactileVolumeSliderGuide.vi,
  'studio-eq-mixer': studioEqMixerGuide.vi,
  'spectrum-audio-player': spectrumAudioPlayerGuide.vi,
  'pixel-dissolve-reveal': pixelDissolveGuide.vi,
  'pixel-ripple-grid': pixelRippleGridGuide.vi,
  'pixel-matrix-board': pixelMatrixBoardGuide.vi,
  'pixel-weather-diorama': pixelWeatherGuide.vi,
  'pixel-retro-controls': pixelRetroControlsGuide.vi,
  'pixel-slide-stream': pixelSlideStreamGuide.vi,
}

const en: Record<string, DemoGuide> = {
  'glass-bubble': glassBubbleGuide.en,
  'image-accordion': imageAccordionGuide.en,
  'stone-skip': stoneSkipGuide.en,
  'stacked-bars': stackedBarsGuide.en,
  'vinyl-sleeve': vinylSleeveGuide.en,
  'vernier-ruler': vernierRulerGuide.en,
  'paper-fold': paperFoldGuide.en,
  'command-vault': commandVaultGuide.en,
  'split-flap': splitFlapGuide.en,
  'market-candle-chart': marketCandleGuide.en,
  'metallic-card': metallicCardGuide.en,
  'sand-earth-globe': sandEarthGlobeGuide.en,
  'glyph-morph-cube': glyphMorphCubeGuide.en,
  'still-pond-ripple': stillPondRippleGuide.en,
  'fluid-ink-ribbon': fluidInkRibbonGuide.en,
  'mono-color-curtain': monoColorCurtainGuide.en,
  'kinetic-otp-vault': kineticOtpVaultGuide.en,
  'tactile-controls': tactileControlsGuide.en,
  'sculpted-buttons': sculptedButtonsGuide.en,
  'rotary-knob': rotaryKnobGuide.en,
  'hold-to-confirm': holdToConfirmGuide.en,
  'live-order-book': liveOrderBookGuide.en,
  'spring-file-stack': springFileStackGuide.en,
  'vietqr-transfer-pad': vietqrTransferPadGuide.en,
  'balance-vault-card': balanceVaultCardGuide.en,
  'manga-spread-reader': mangaSpreadReaderGuide.en,
  'manga-volume-shelf': mangaVolumeShelfGuide.en,
  'tactile-volume-slider': tactileVolumeSliderGuide.en,
  'studio-eq-mixer': studioEqMixerGuide.en,
  'spectrum-audio-player': spectrumAudioPlayerGuide.en,
  'pixel-dissolve-reveal': pixelDissolveGuide.en,
  'pixel-ripple-grid': pixelRippleGridGuide.en,
  'pixel-matrix-board': pixelMatrixBoardGuide.en,
  'pixel-weather-diorama': pixelWeatherGuide.en,
  'pixel-retro-controls': pixelRetroControlsGuide.en,
  'pixel-slide-stream': pixelSlideStreamGuide.en,
}

export const demoGuides = { vi, en }
