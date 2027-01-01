/** Over the feed: the title, and the search box once it is asked for. */
import { useState } from 'react'
import { StyleSheet, View } from 'react-native'

import { communityCopy } from '../../../i18n/community/forum'
import { useLocale } from '../../../i18n/locale-context'
import { useTheme } from '../../../theme/theme-context'
import { IconButton } from '../../../ui/controls/icon-button'
import { LuvaIcon } from '../../../ui/icons'
import { type ActiveFilter, ActiveFilters } from '../../../ui/sheet/active-filters'
import { HubHead } from '../hub/hub-head'
import { AuthBanner } from '../parts/auth-banner'
import { HubIcon } from '../parts/hub-icon'
import { TextBox } from '../parts/text-box'
import type { Hub } from '../state/use-hub'

export function FeedHead({ hub }: { hub: Hub }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = communityCopy[locale]
  const { feed } = hub
  const { category, sort, q } = feed.query
  const [searching, setSearching] = useState(q !== '')
  const filters: ActiveFilter[] = []
  if (category !== 'all' && category !== 'announcements') {
    filters.push({ name: m.categories[category], clear: () => feed.change({ category: 'all' }) })
  }
  if (sort !== 'active') {
    filters.push({ name: m.sorts[sort], clear: () => feed.change({ sort: 'active' }) })
  }
  const toggleSearch = () => {
    if (searching) feed.change({ q: '' })
    setSearching(!searching)
  }
  return (
    <View style={styles.head}>
      <HubHead hub={hub}>
        <IconButton
          label={searching ? m.closeSearch : m.searchPlaceholder}
          selected={searching}
          onPress={toggleSearch}
        >
          <HubIcon name={searching ? 'close' : 'search'} color={palette.foreground} size={20} />
        </IconButton>
        <IconButton
          label={m.filters}
          dot={filters.length > 0}
          onPress={() => hub.setSheet('filters')}
        >
          <LuvaIcon name="filter" color={palette.foreground} size={22} />
        </IconButton>
      </HubHead>
      {searching && !hub.group ? (
        <TextBox
          search
          autoFocus
          height={44}
          label={m.searchPlaceholder}
          placeholder={m.searchPlaceholder}
          value={q}
          returnKeyType="search"
          onChangeText={(next) => feed.change({ q: next })}
        />
      ) : null}
      {hub.group ? null : <ActiveFilters filters={filters} clearLabel={m.clearFilter} />}
      {feed.authPrompt ? <AuthBanner /> : null}
    </View>
  )
}

const styles = StyleSheet.create({ head: { gap: 4, paddingBottom: 4 } })
