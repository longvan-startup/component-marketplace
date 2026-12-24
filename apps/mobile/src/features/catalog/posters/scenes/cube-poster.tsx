/** Turning cube with a glyph on every face. */
import { Canvas, Group, Path, Skia } from '@shopify/react-native-skia'
import { StyleSheet, View } from 'react-native'
import { alpha, WHITE } from '../../../../theme/scale'
import { CUBE } from '../ink'
import { Fade, Fill, StyledText } from '../poster-kit'

const CUBE_FACES = [
  { id: 'top', d: 'M70 12L116 38L70 64L24 38Z', fill: alpha('#EBECF4', 0.08), line: 0.16 },
  { id: 'left', d: 'M24 38L70 64L70 114L24 88Z', fill: alpha('#989CB0', 0.08), line: 0.12 },
  { id: 'right', d: 'M116 38L70 64L70 114L116 88Z', fill: alpha('#5F6378', 0.1), line: 0.1 },
].flatMap((face) => {
  const path = Skia.Path.MakeFromSVGString(face.d)
  return path ? [{ ...face, path }] : []
})

const GLYPHS = ['#', '@', '%', '*', '7', '1', '0', '+'] as const

const CUBE_SCALE = 112 / 124

export function CubePoster() {
  return (
    <Fill color={CUBE.room}>
      <View style={styles.cube}>
        <Canvas style={StyleSheet.absoluteFill}>
          <Group transform={[{ scale: CUBE_SCALE }]}>
            {CUBE_FACES.map((face) => (
              <Group key={face.id}>
                <Path path={face.path} color={face.fill} />
                <Path path={face.path} style="stroke" color={alpha(WHITE, face.line)} />
              </Group>
            ))}
          </Group>
        </Canvas>
        {GLYPHS.map((glyph, index) => (
          <Fade
            key={glyph}
            index={index}
            style={[
              styles.glyph,
              {
                left: (44 + (index % 4) * 18) * CUBE_SCALE - 9,
                top: (42 + Math.floor(index / 4) * 26) * CUBE_SCALE - 13,
              },
            ]}
          >
            <StyledText
              size={12 * CUBE_SCALE}
              color={index % 2 === 0 ? CUBE.violet : CUBE.white}
              style={styles.bold}
            >
              {glyph}
            </StyledText>
          </Fade>
        ))}
      </View>
    </Fill>
  )
}

const styles = StyleSheet.create({
  bold: { fontWeight: '700', textAlign: 'center' },
  cube: { width: 126, height: 112 },
  glyph: { position: 'absolute', width: 18 },
})
