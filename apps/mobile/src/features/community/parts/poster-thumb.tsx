/** A component's picture at list size. The posters are drawn for a card and crop when the
 *  box is small, so this draws one at card size and shrinks the whole thing. */
import type { CatalogComponent } from '@marketplace/shared'
import { StyleSheet, View } from 'react-native'

import { ComponentPoster } from '../../catalog/posters/component-poster'

const CARD_WIDTH = 300

export function PosterThumb({
  item,
  width,
  height,
}: {
  item: CatalogComponent
  width: number
  height: number
}) {
  const scale = width / CARD_WIDTH
  return (
    <View style={[styles.frame, { width, height }]}>
      <View style={{ width: CARD_WIDTH, height: height / scale, transform: [{ scale }] }}>
        <ComponentPoster item={item} inset="flush" />
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  frame: { alignItems: 'center', justifyContent: 'center', overflow: 'hidden', borderRadius: 10 },
})
