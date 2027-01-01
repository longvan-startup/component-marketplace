/** Search on top, the emoji used last, then every group with its tab. */
import {
  type Emoji,
  type EmojiGroupId,
  readEmojiGroups,
  searchEmoji,
} from '@marketplace/shared/emoji'
import { memo, useEffect, useMemo, useRef, useState } from 'react'
import { FlatList, Text as PlainText, Pressable, StyleSheet, View } from 'react-native'

import { communityWriting } from '../../../i18n/community/writing'
import { useLocale } from '../../../i18n/locale-context'
import { useTheme } from '../../../theme/theme-context'
import { Text } from '../../../ui/typography/text'
import { TextBox } from '../parts/text-box'
import {
  type EmojiLine,
  emojiCells,
  emojiLines,
  HEAD_HEIGHT,
  LINE_HEIGHT,
  lineOffsets,
  PER_LINE,
} from './emoji-lines'
import { loadRecentEmoji, saveRecentEmoji } from './recent-emoji'

export default function EmojiPanel({ onPick }: { onPick: (char: string) => void }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityWriting[locale]
  const list = useRef<FlatList<EmojiLine>>(null)
  const [query, setQuery] = useState('')
  const [recent, setRecent] = useState<readonly string[]>([])
  const [tab, setTab] = useState<EmojiGroupId>('faces')
  /* the list on screen stays still while picking; the new order shows next time */
  const latest = useRef(recent)
  useEffect(() => {
    void loadRecentEmoji().then((saved) => {
      latest.current = saved
      setRecent(saved)
    })
  }, [])

  const groups = useMemo(() => readEmojiGroups(locale), [locale])
  const searching = query.trim() !== ''
  const lines = useMemo(() => {
    if (searching) return emojiCells(searchEmoji(groups, query), 'found')
    const byChar = new Map(groups.flatMap(({ emoji }) => emoji).map((item) => [item.char, item]))
    const used = recent.flatMap((char) => byChar.get(char) ?? [])
    return emojiLines(groups, m.emojiGroups, { name: m.recentEmoji, emoji: used })
  }, [groups, searching, query, recent, m])
  const offsets = useMemo(() => lineOffsets(lines), [lines])

  const pickRef = useRef<(char: string) => void>(() => undefined)
  pickRef.current = (char) => {
    onPick(char)
    latest.current = saveRecentEmoji(latest.current, char)
  }
  const pick = useRef((char: string) => pickRef.current(char)).current

  const jump = (id: EmojiGroupId) => {
    setQuery('')
    setTab(id)
    requestAnimationFrame(() => {
      const index = lines.findIndex((line) => 'head' in line && line.group === id)
      if (index >= 0) list.current?.scrollToIndex({ index, animated: false })
    })
  }
  return (
    <View style={styles.panel}>
      <View style={styles.search}>
        <TextBox
          search
          label={m.searchEmoji}
          placeholder={m.searchEmoji}
          value={query}
          onChangeText={setQuery}
        />
      </View>
      <FlatList
        ref={list}
        data={lines}
        keyExtractor={({ key }) => key}
        keyboardShouldPersistTaps="handled"
        initialNumToRender={9}
        windowSize={5}
        getItemLayout={(_, index) => ({
          length: 'head' in (lines[index] ?? {}) ? HEAD_HEIGHT : LINE_HEIGHT,
          offset: offsets[index] ?? 0,
          index,
        })}
        onScroll={({ nativeEvent }) => {
          if (searching) return
          const top = nativeEvent.contentOffset.y + 8
          const shown = lines.findLast(
            (line, index) => 'head' in line && line.group && (offsets[index] ?? 0) <= top,
          )
          if (shown && 'head' in shown && shown.group) setTab(shown.group)
        }}
        scrollEventThrottle={100}
        ListEmptyComponent={
          <Text style={[styles.empty, { color: palette.mutedForeground }]}>{m.noEmoji}</Text>
        }
        renderItem={({ item }) =>
          'head' in item ? (
            <Text style={[styles.head, { color: palette.foreground }]}>{item.head}</Text>
          ) : (
            <Cells emoji={item.emoji} onPick={pick} />
          )
        }
        style={styles.list}
      />
      <View style={[styles.tabs, { borderTopColor: palette.border }]}>
        {groups.map(({ id, emoji }) => {
          const on = !searching && tab === id
          return (
            <Pressable
              key={id}
              onPress={() => jump(id)}
              accessibilityRole="tab"
              accessibilityLabel={m.emojiGroups[id]}
              accessibilityState={{ selected: on }}
              style={[styles.tab, on && { borderTopColor: palette.foreground }]}
            >
              <PlainText style={[styles.tabFace, !on && styles.tabOff]}>{emoji[0]?.char}</PlainText>
            </Pressable>
          )
        })}
      </View>
    </View>
  )
}

const Cells = memo(function Cells({
  emoji,
  onPick,
}: {
  emoji: readonly Emoji[]
  onPick: (char: string) => void
}) {
  return (
    <View style={styles.cells}>
      {emoji.map(({ char, name }) => (
        <Pressable
          key={char}
          onPress={() => onPick(char)}
          accessibilityRole="button"
          accessibilityLabel={name}
          style={({ pressed }) => [styles.cell, pressed && styles.pressed]}
        >
          <PlainText style={styles.emoji}>{char}</PlainText>
        </Pressable>
      ))}
    </View>
  )
})

const styles = StyleSheet.create({
  panel: { flex: 1 },
  search: { paddingHorizontal: 16, paddingBottom: 8 },
  list: { flex: 1, paddingHorizontal: 12 },
  head: {
    height: HEAD_HEIGHT,
    paddingHorizontal: 6,
    paddingTop: 9,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '500',
  },
  cells: { height: LINE_HEIGHT, flexDirection: 'row' },
  cell: { width: `${100 / PER_LINE}%`, alignItems: 'center', justifyContent: 'center' },
  pressed: { transform: [{ scale: 1.2 }] },
  emoji: { fontSize: 27, lineHeight: 36 },
  empty: { paddingVertical: 40, textAlign: 'center', fontSize: 15, lineHeight: 22 },
  tabs: { flexDirection: 'row', borderTopWidth: 1, paddingHorizontal: 8 },
  tab: {
    flex: 1,
    alignItems: 'center',
    borderTopWidth: 2,
    borderTopColor: 'transparent',
    paddingTop: 7,
  },
  tabFace: { fontSize: 19, lineHeight: 26 },
  tabOff: { opacity: 0.45 },
})
