/** Real editorial album jacket renderer for VinylSleevePlayer. */
import type { VinylAlbum } from './vinyl-sleeve-data'

export function VinylAlbumArt({ album }: { album: VinylAlbum }) {
  return (
    <>
      <img
        src={album.coverUrl}
        alt={album.name}
        loading="eager"
        decoding="async"
        draggable={false}
        className="vs-cover-img"
      />
      <span aria-hidden="true" className="vs-cover-sheen" />
    </>
  )
}
