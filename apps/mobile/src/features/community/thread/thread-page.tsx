/** A thread on its own page, opened from a chat message or right after posting. */
import type { CatalogComponent } from '@marketplace/shared'
import { StyleSheet, View } from 'react-native'

import { useNav } from '../../../shell/nav/nav-context'
import { ThreadView } from './thread-view'

export function ThreadPage({
  threadId,
  items,
}: {
  threadId: string
  items: readonly CatalogComponent[]
}) {
  const nav = useNav()
  return (
    <View style={styles.page}>
      <ThreadView threadId={threadId} items={items} onBack={nav.back} />
    </View>
  )
}

const styles = StyleSheet.create({ page: { paddingHorizontal: 16, paddingBottom: 32 } })
