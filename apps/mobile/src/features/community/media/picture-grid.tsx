/** The pictures of a post, a reply or a message. One keeps its shape, more share a square
 *  grid. A tap opens them full screen. */
import type { CommunityAttachment } from '@marketplace/shared'
import { useState } from 'react'
import { Image, Pressable, StyleSheet, View } from 'react-native'

import { communityWriting } from '../../../i18n/community/writing'
import { useLocale } from '../../../i18n/locale-context'
import { useTheme } from '../../../theme/theme-context'
import { PictureViewer } from './picture-viewer'

/** A very tall picture is cut to this shape in the list; the viewer shows all of it. */
const TALLEST = 0.8

export function PictureGrid({
  attachments,
  maxWidth,
}: {
  attachments: readonly CommunityAttachment[] | undefined
  maxWidth?: number
}) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityWriting[locale]
  const [openAt, setOpenAt] = useState<number | null>(null)
  const pictures = (attachments ?? []).filter(({ kind }) => kind === 'image')
  const [first, ...others] = pictures
  if (!first) return null

  const cell = (picture: CommunityAttachment, shape: object) => {
    const index = pictures.indexOf(picture)
    return (
      <Pressable
        key={picture.id}
        onPress={() => setOpenAt(index)}
        accessibilityRole="imagebutton"
        accessibilityLabel={m.picture(index + 1, pictures.length)}
        style={[{ backgroundColor: palette.muted }, shape]}
      >
        <Image source={{ uri: picture.url }} resizeMode="cover" style={styles.fill} />
      </Pressable>
    )
  }
  const shapeOf = () => {
    if (others.length === 0) {
      const ratio = Math.max(TALLEST, first.width / first.height)
      return cell(first, { aspectRatio: ratio, width: '100%', maxWidth: first.width })
    }
    if (pictures.length === 4) {
      return (
        <View style={styles.wrap}>{pictures.map((picture) => cell(picture, styles.quarter))}</View>
      )
    }
    return (
      <View style={[styles.row, { aspectRatio: pictures.length === 2 ? 2 : 1 }]}>
        {cell(first, styles.half)}
        <View style={[styles.half, styles.column]}>
          {others.map((picture) => cell(picture, styles.half))}
        </View>
      </View>
    )
  }
  return (
    <View style={[styles.frame, { maxWidth }]}>
      {shapeOf()}
      {openAt === null ? null : (
        <PictureViewer pictures={pictures} startAt={openAt} onClose={() => setOpenAt(null)} />
      )}
    </View>
  )
}

const styles = StyleSheet.create({
  frame: { overflow: 'hidden', borderRadius: 14 },
  fill: { width: '100%', height: '100%' },
  row: { flexDirection: 'row', gap: 4 },
  column: { gap: 4 },
  wrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 4 },
  half: { flex: 1 },
  quarter: { width: '49%', flexGrow: 1, aspectRatio: 1 },
})
