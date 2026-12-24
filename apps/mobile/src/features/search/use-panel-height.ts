/** Height of the search dialog: as tall as its results, up to the room there is. */
import { useState } from 'react'
import type { LayoutChangeEvent } from 'react-native'

/** The input line with its rule, and the border around the dialog. */
const HEADER = 67

export function usePanelHeight(room: number) {
  const [filter, setFilter] = useState(0)
  const [list, setList] = useState(0)
  const [footer, setFooter] = useState(0)
  return {
    height: list > 0 ? Math.min(room, HEADER + filter + list + footer) : room,
    onFilter: (event: LayoutChangeEvent) => setFilter(event.nativeEvent.layout.height),
    onList: (_width: number, height: number) => setList(height),
    onFooter: (event: LayoutChangeEvent) => setFooter(event.nativeEvent.layout.height),
  }
}
