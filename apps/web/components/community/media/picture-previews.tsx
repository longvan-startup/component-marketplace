'use client'

/** The pictures that will go out with the text, each with a button to take it out. */
import type { Pictures } from '../../../features/community/media/use-pictures'
import { useMessages } from '../../../i18n/client'
import { CloseIcon } from '../hub/community-icons'

export function PicturePreviews({ pictures }: { pictures: Pictures }) {
  const m = useMessages().community
  const { problem } = pictures
  if (pictures.pictures.length === 0 && !problem) return null

  return (
    <div className="flex flex-col gap-2">
      {pictures.pictures.length > 0 ? (
        <ul className="flex flex-wrap gap-2">
          {pictures.pictures.map(({ key, previewUrl, attachment }) => (
            <li
              key={key}
              data-picture-preview={attachment ? 'ready' : 'sending'}
              className="relative size-20 overflow-hidden rounded-lg bg-muted"
            >
              {/* biome-ignore lint/performance/noImgElement: a local file, nothing to optimise */}
              <img
                src={previewUrl}
                alt=""
                className={`size-full object-cover transition-opacity ${attachment ? '' : 'opacity-40'}`}
              />
              {attachment ? null : (
                <span
                  role="status"
                  aria-label={m.writing.sendingPicture}
                  className="absolute inset-0 m-auto size-5 animate-spin rounded-full border-2 border-foreground border-t-transparent"
                />
              )}
              <button
                type="button"
                aria-label={m.writing.removePicture}
                onClick={() => pictures.remove(key)}
                className="absolute right-1 top-1 grid size-6 cursor-pointer place-items-center rounded-full bg-black/60 text-white transition-colors hover:bg-black/80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&_svg]:size-3.5"
              >
                <CloseIcon />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
      {problem ? (
        <p role="alert" className="text-sm text-danger">
          {problem === 'unreadable' || problem === 'tooMany' || problem === 'unavailable'
            ? m.writing.pictureProblems[problem]
            : m.problems[problem]}
        </p>
      ) : null}
    </div>
  )
}
