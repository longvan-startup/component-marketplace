/** A thread on its own page, opened from a chat message or right after posting. */
import { StyleSheet, View } from 'react-native'

import { BackLink } from './back-link'
import { ThreadView } from './thread-view'

export function ThreadPage({ threadId }: { threadId: string }) {
  return (
    <View style={styles.page}>
      <ThreadView threadId={threadId} header={(slug) => <BackLink slug={slug} />} />
    </View>
  )
}

const styles = StyleSheet.create({ page: { paddingHorizontal: 16, paddingVertical: 32 } })
