/**
 * Canvas 2D archival gallery card renderer for PixelSlideStream.
 */
import { drawDissolveColumn } from './slide-stream-dissolve'
import { computeColumnDissolve, type PixelSlideCard } from './slide-stream-math'
import {
  type CachedCardMedia,
  computeStreamLayout,
  DARK_PALETTE,
  fitCardText,
  getCoverCrop,
  LIGHT_PALETTE,
  type StreamPalette,
  sampleCoverImage,
} from './slide-stream-palette'

export interface RenderCardsParams {
  ctx: CanvasRenderingContext2D
  width: number
  height: number
  dpr: number
  offset: number
  cell: number
  edgeRatio: number
  isLight: boolean
  fontFamily: string
  cards: readonly PixelSlideCard[]
  resolveText: (card: PixelSlideCard) => { title: string; subtitle: string }
  cache: Map<string, CachedCardMedia>
}

interface SolidSliceOpts {
  ctx: CanvasRenderingContext2D
  card: PixelSlideCard
  media: CachedCardMedia | undefined
  cardX: number
  cardY: number
  cardW: number
  cardH: number
  photoH: number
  localX: number
  sliceW: number
  title: string
  subtitle: string
  fontFamily: string
  pal: StreamPalette
}

function drawSolidSlice(opts: SolidSliceOpts): void {
  const { ctx, card, media, cardX, cardY, cardW, cardH, photoH, localX, sliceW, pal } = opts
  const destX = cardX + localX
  ctx.save()
  ctx.beginPath()
  ctx.rect(destX - 1, cardY, sliceW + 2, cardH + 6)
  ctx.clip()

  ctx.fillStyle = pal.cardShadow
  ctx.fillRect(destX, cardY + 3, sliceW, cardH)

  ctx.beginPath()
  ctx.rect(destX, cardY, sliceW, cardH)
  ctx.clip()

  if (media?.loaded && media.img) {
    const { sx, sy, sw, sh } = getCoverCrop(media.img, cardW, photoH)
    ctx.drawImage(
      media.img,
      sx + (localX / cardW) * sw,
      sy,
      Math.max(1, (sliceW / cardW) * sw),
      sh,
      destX,
      cardY,
      sliceW,
      photoH,
    )
  } else {
    const grad = ctx.createLinearGradient(cardX, cardY, cardX, cardY + photoH)
    grad.addColorStop(0, card.fallbackFrom)
    grad.addColorStop(1, card.fallbackTo)
    ctx.fillStyle = grad
    ctx.fillRect(destX, cardY, sliceW, photoH)
  }

  ctx.fillStyle = pal.cardBg
  ctx.fillRect(destX, cardY + photoH, sliceW, cardH - photoH)
  ctx.fillStyle = pal.divider
  ctx.fillRect(destX, cardY + photoH, sliceW, 1)

  const maxTextW = Math.max(40, cardW - 24)
  ctx.textBaseline = 'alphabetic'
  ctx.fillStyle = pal.title
  ctx.font = `600 12.5px ${opts.fontFamily}`
  ctx.fillText(fitCardText(ctx, opts.title, maxTextW), cardX + 12, cardY + photoH + 21)

  ctx.fillStyle = pal.subtitle
  ctx.font = `400 11px ${opts.fontFamily}`
  ctx.fillText(fitCardText(ctx, opts.subtitle, maxTextW), cardX + 12, cardY + photoH + 38)

  ctx.strokeStyle = pal.cardBorder
  ctx.lineWidth = 1
  ctx.strokeRect(cardX + 0.5, cardY + 0.5, cardW - 1, cardH - 1)
  ctx.restore()
}

export function renderSlideStreamFrame(params: RenderCardsParams): void {
  const { ctx, width, height, dpr, offset, cell, edgeRatio, isLight, fontFamily, cards, cache } =
    params
  const pal = isLight ? LIGHT_PALETTE : DARK_PALETTE
  const { cardW, cardH, photoH, cardY, pitch, totalTrack, edgeZone } = computeStreamLayout(
    width,
    height,
    cards.length,
    edgeRatio,
  )

  ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
  ctx.clearRect(0, 0, width, height)
  ctx.fillStyle = pal.stageBg
  ctx.fillRect(0, 0, width, height)

  const cols = Math.ceil(cardW / cell)
  const photoRows = Math.ceil(photoH / cell)
  const totalRows = Math.ceil(cardH / cell)
  const copies = Math.ceil((width + totalTrack) / totalTrack) + 1

  for (let copy = -1; copy <= copies; copy += 1) {
    for (let i = 0; i < cards.length; i += 1) {
      const card = cards[i]
      if (!card) continue
      const cardX = copy * totalTrack + i * pitch - offset
      if (cardX > width + edgeZone * 0.65 || cardX + cardW < -edgeZone * 0.65) continue

      const media = cache.get(card.imageUrl)
      if (media?.loaded && media.img) {
        if (media.cols !== cols || media.rows !== photoRows || media.pixelSize !== cell) {
          media.pixels = sampleCoverImage(media.img, cols, photoRows, cardW, photoH)
          media.cols = cols
          media.rows = photoRows
          media.pixelSize = cell
        }
      }

      let solidStartCol = -1
      let solidEndCol = -1
      for (let c = 0; c < cols; c += 1) {
        const state = computeColumnDissolve(cardX + c * cell + cell * 0.5, width, edgeZone)
        if (state.side === 'center') {
          if (solidStartCol === -1) solidStartCol = c
          solidEndCol = c
          continue
        }
        drawDissolveColumn({
          ctx,
          card,
          cardX,
          cardY,
          col: c,
          cols,
          photoRows,
          totalRows,
          cell,
          width,
          factor: state.factor,
          side: state.side,
          pxData: media?.pixels ?? null,
          pal,
        })
      }

      if (solidStartCol !== -1 && solidEndCol >= solidStartCol) {
        const caption = params.resolveText(card)
        drawSolidSlice({
          ctx,
          card,
          media,
          cardX,
          cardY,
          cardW,
          cardH,
          photoH,
          localX: solidStartCol * cell,
          sliceW: Math.min(cardW - solidStartCol * cell, (solidEndCol - solidStartCol + 1) * cell),
          title: caption.title,
          subtitle: caption.subtitle,
          fontFamily,
          pal,
        })
      }
    }
  }
}
