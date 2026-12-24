import { type ComponentRef, type RefObject, useEffect } from 'react'
import { type ScrollView, TextInput } from 'react-native'

export type ScrollRef = ComponentRef<typeof ScrollView>

/** Room kept between the input and the keyboard. */
const GAP = 24

/**
 * Scrolls the focused input above the keyboard, as a phone browser does.
 *
 * @param scroll the scroll view around the inputs, reaching the bottom of the screen
 * @param keyboard height the keyboard covers, from `useKeyboardHeight`
 */
export function useRevealInput(scroll: RefObject<ScrollRef | null>, keyboard: number) {
  useEffect(() => {
    if (keyboard === 0) return
    /* one frame later the bottom padding for the keyboard is laid out */
    const frame = requestAnimationFrame(() => {
      const input = TextInput.State.currentlyFocusedInput()
      const view = scroll.current
      const content = view?.getInnerViewRef()
      if (!input || !view || !content) return
      view.getNativeScrollRef()?.measureInWindow((_sx, viewTop, _sw, viewHeight) => {
        input.measureInWindow((_x, inputTop, _w, inputHeight) => {
          const hidden = inputTop + inputHeight + GAP - (viewTop + viewHeight - keyboard)
          if (hidden <= 0) return
          content.measureInWindow((_cx: number, contentTop: number) => {
            view.scrollTo({ y: viewTop - contentTop + hidden, animated: true })
          })
        })
      })
    })
    return () => cancelAnimationFrame(frame)
  }, [keyboard, scroll])
}
