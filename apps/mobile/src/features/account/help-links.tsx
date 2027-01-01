/** The pages nothing else in the app leads to: guides, questions and the terms. */
import { StyleSheet, View } from 'react-native'

import { useLocale } from '../../i18n/locale-context'
import { layoutCopy } from '../../i18n/shell/layout'
import { useNav } from '../../shell/nav/nav-context'
import { useTheme } from '../../theme/theme-context'
import { MenuRow } from '../../ui/header/menu-parts'

const PAGES = ['guides', 'faq', 'legal'] as const

export function HelpLinks() {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const nav = useNav()
  const m = layoutCopy[locale].help
  return (
    <View style={[styles.list, { borderTopColor: palette.border }]}>
      {PAGES.map((name) => (
        <MenuRow key={name} label={m[name]} onPress={() => nav.open({ name })} />
      ))}
    </View>
  )
}

const styles = StyleSheet.create({
  /* the rows pad themselves, so their text lines up with the page */
  list: { marginHorizontal: -12, borderTopWidth: 1, paddingTop: 12 },
})
