/** Wordmark and glass in one canvas, so each block really blurs the letters behind it. */
import {
  Blur,
  Canvas,
  Fill,
  Group,
  Paint,
  Text as SkiaText,
  useFont,
} from '@shopify/react-native-skia'
import { Fragment, type ReactNode } from 'react'
import type { SharedValue } from 'react-native-reanimated'

import { alpha } from '../../../../theme/scale'
import { GlassSurface, useBlockPlace } from './glass-block'
import { GLASS_BLOCKS, type GlassBlock } from './glass-blocks'

const [CREST, CORE, FRONT] = GLASS_BLOCKS as readonly [GlassBlock, GlassBlock, GlassBlock]

export function GlassSculpture({
  width,
  height,
  color,
  dark,
  clock,
  pulse,
}: {
  width: number
  height: number
  color: string
  dark: boolean
  clock: SharedValue<number>
  pulse: SharedValue<number>
}) {
  /* clamp(3.1rem, 11.5vw, 6.25rem) and clamp(7.2rem, 24vw, 12.5rem) */
  const size = Math.min(100, Math.max(49.6, width * 0.115))
  const rig = Math.min(200, Math.max(115.2, width * 0.24))
  const font = useFont(require('@expo-google-fonts/inter/700Bold/Inter_700Bold.ttf'), size)
  const center = { x: width / 2, y: height / 2 }
  const crest = useBlockPlace(CREST, rig, center, clock, pulse)
  const core = useBlockPlace(CORE, rig, center, clock, pulse)
  const front = useBlockPlace(FRONT, rig, center, clock, pulse)
  if (!font) return null

  /* tracking -0.045em, so every glyph gets its own x; the word gap is 0.18em */
  const text = 'Luva Pro'
  const advances = font.getGlyphWidths(font.getGlyphIDs(text))
  let x = 0
  const glyphs = Array.from(text).map((char, index) => {
    const at = x
    x += char === ' ' ? size * 0.18 : (advances[index] ?? 0) - size * 0.045
    return { id: `${index}-${char}`, char, at, soft: index > 4 }
  })
  const left = (width - x) / 2
  const baseline = height / 2 + size * 0.36
  const word = glyphs.map((glyph) => (
    <SkiaText
      key={glyph.id}
      x={left + glyph.at}
      y={baseline}
      text={glyph.char}
      font={font}
      color={glyph.soft ? alpha(color, 0.92) : color}
    />
  ))

  /* The canvas is see-through, so a backdrop blur would leave the sharp letters
     showing under the blurred ones. Each block clears its own outline first and
     draws what lies behind it again, blurred. */
  const scene: ReactNode[] = [<Fragment key="word">{word}</Fragment>]
  const blocks = [
    { block: CREST, place: crest },
    { block: CORE, place: core },
    { block: FRONT, place: front },
  ]
  const painted = blocks.map(({ block, place }, index) => {
    const behind = [...scene]
    const surface = { block, place, index: blocks.length - 1 - index, dark, clock }
    scene.push(<GlassSurface key={block.id} {...surface} faint />)
    return (
      <Fragment key={block.id}>
        <Group clip={place.outline}>
          <Fill blendMode="clear" />
          <Group
            layer={
              <Paint>
                <Blur blur={block.backdrop} />
              </Paint>
            }
          >
            {behind}
          </Group>
        </Group>
        <GlassSurface {...surface} />
      </Fragment>
    )
  })

  return (
    <Canvas pointerEvents="none" style={{ width, height }}>
      {word}
      {painted}
    </Canvas>
  )
}
