/** Every filter of a list in one sheet. A choice works at once; the button only goes back. */
import type { ReactNode } from 'react'
import { ScrollView, StyleSheet, View } from 'react-native'

import { Button } from '../controls/button'
import { BottomSheet } from './bottom-sheet'

export function FilterSheet({
  copy,
  done,
  onReset,
  onClose,
  children,
}: {
  copy: { filters: string; closeFilters: string; resetFilters: string }
  /** label of the button, e.g. how many results are behind the sheet */
  done: string
  /** left out while nothing is filtered */
  onReset?: () => void
  onClose: () => void
  children: ReactNode
}) {
  return (
    <BottomSheet label={copy.filters} closeLabel={copy.closeFilters} onClose={onClose}>
      {(close) => (
        <>
          <ScrollView
            showsVerticalScrollIndicator={false}
            style={styles.scroll}
            contentContainerStyle={styles.groups}
          >
            {children}
          </ScrollView>
          <View style={styles.actions}>
            {onReset ? (
              <Button variant="ghost" size="lg" label={copy.resetFilters} onPress={onReset} />
            ) : null}
            <Button size="lg" label={done} onPress={() => close()} style={styles.done} />
          </View>
        </>
      )}
    </BottomSheet>
  )
}

const styles = StyleSheet.create({
  scroll: { flexGrow: 0, flexShrink: 1 },
  groups: { gap: 20, paddingHorizontal: 24, paddingBottom: 16 },
  actions: { flexDirection: 'row', gap: 8, paddingHorizontal: 20, paddingTop: 8 },
  done: { flex: 1 },
})
