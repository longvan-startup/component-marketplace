/** Site footer: brand, link columns, the dot mountain and the legal line. */
import { Image, Linking, Pressable, StyleSheet, View } from 'react-native'
import { useSafeAreaInsets } from 'react-native-safe-area-context'

import { useLocale } from '../../i18n/locale-context'
import { layoutCopy } from '../../i18n/shell/layout'
import { type Nav, useNav } from '../../shell/nav/nav-context'
import { useTheme } from '../../theme/theme-context'
import { LAYOUT } from '../../theme/tokens'
import { LuvaIcon } from '../icons'
import { BRAND_NAME, LuvaLogo } from '../logo/luva-logo'
import { ScalePressable } from '../primitives'
import { Text } from '../typography/text'
import { DotField } from './dot-field'

const REPO_URL = 'https://github.com/longvan-startup/component-marketplace'
const TEAM = [
  /* the first photo is shrunk inside its circle so the face is not too big */
  { login: 'DaoDungVan', scale: 0.75 },
  { login: 'NguyenTuMinhLong', scale: 1 },
] as const

type LinkId = keyof (typeof layoutCopy)['vi']['footer']['links']
const COLUMNS = [
  { id: 'product', items: ['catalog', 'pricing', 'community'] },
  { id: 'company', items: ['terms', 'privacy', 'contact'] },
  { id: 'resources', items: ['guides', 'faq', 'blog'] },
] as const satisfies readonly { id: string; items: readonly LinkId[] }[]
const LEGAL = ['privacy', 'terms', 'license'] as const

/** Contact and blog have no page yet, on the web either. */
const TARGETS: Partial<Record<LinkId, (nav: Nav) => void>> = {
  catalog: (nav) => nav.goTab('catalog'),
  pricing: (nav) => nav.open({ name: 'pricing' }),
  community: (nav) => nav.goTab('community'),
  terms: (nav) => nav.open({ name: 'legal', section: 'terms' }),
  privacy: (nav) => nav.open({ name: 'legal', section: 'privacy' }),
  license: (nav) => nav.open({ name: 'legal', section: 'license' }),
  guides: (nav) => nav.open({ name: 'guides' }),
  faq: (nav) => nav.open({ name: 'faq' }),
}

function FooterLink({ id, small = false }: { id: LinkId; small?: boolean }) {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const nav = useNav()
  const target = TARGETS[id]
  const style = [small ? styles.copyright : styles.link, { color: palette.mutedForeground }]
  const label = layoutCopy[locale].footer.links[id]
  if (!target) return <Text style={style}>{label}</Text>
  return (
    <Pressable onPress={() => target(nav)} hitSlop={10} accessibilityRole="link">
      {({ pressed }) => (
        <Text style={[...style, pressed && { color: palette.primary }]}>{label}</Text>
      )}
    </Pressable>
  )
}

function TeamChip() {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = layoutCopy[locale].footer
  return (
    <ScalePressable
      onPress={() => void Linking.openURL(REPO_URL)}
      hitSlop={4}
      accessibilityRole="link"
      accessibilityLabel={m.sourceLabel}
      style={[styles.chip, { backgroundColor: palette.surface, borderColor: palette.border }]}
    >
      <View style={styles.faces}>
        {TEAM.map((member, index) => (
          <View
            key={member.login}
            style={[
              styles.face,
              index > 0 && styles.overlap,
              { backgroundColor: palette.surface, borderColor: palette.surface },
            ]}
          >
            <Image
              source={{ uri: `https://github.com/${member.login}.png?size=96` }}
              style={[styles.photo, { transform: [{ scale: member.scale }] }]}
            />
          </View>
        ))}
      </View>
      <Text style={[styles.small, { color: palette.mutedForeground }]}>
        {m.by} <Text style={[styles.strong, { color: palette.foreground }]}>{m.byline}</Text>
      </Text>
      <LuvaIcon name="arrow-up-right" color={palette.mutedForeground} size={14} />
    </ScalePressable>
  )
}

export function Footer() {
  const { palette } = useTheme()
  const { locale } = useLocale()
  const m = layoutCopy[locale].footer
  /* the tab bar floats over the end of a tab, a page only has the home bar */
  const insets = useSafeAreaInsets()
  const clearance = useNav().route ? insets.bottom + 12 : LAYOUT.tabBarClearance - 20
  return (
    <View style={{ backgroundColor: palette.surface, paddingBottom: clearance }}>
      <View style={[styles.rule, { backgroundColor: palette.border }]} />
      <View style={styles.main}>
        <View style={styles.brand}>
          <LuvaLogo size="large" />
          <Text style={[styles.small, styles.blurb, { color: palette.mutedForeground }]}>
            {m.blurb}
          </Text>
          <View style={styles.social}>
            <Pressable
              onPress={() => void Linking.openURL(REPO_URL)}
              hitSlop={6}
              accessibilityRole="link"
              accessibilityLabel="GitHub"
              style={styles.socialItem}
            >
              <LuvaIcon name="github" color={palette.mutedForeground} size={16} />
            </Pressable>
            <View style={styles.socialItem}>
              <LuvaIcon name="mail" color={palette.mutedForeground} size={16} />
            </View>
          </View>
          <TeamChip />
        </View>
        <View style={styles.columns}>
          {COLUMNS.map((column) => (
            <View key={column.id} style={styles.column}>
              <Text style={[styles.heading, { color: palette.foreground }]}>
                {m.columns[column.id]}
              </Text>
              {column.items.map((id) => (
                <FooterLink key={id} id={id} />
              ))}
            </View>
          ))}
        </View>
      </View>
      <DotField />
      <View style={styles.legal}>
        <Text style={[styles.copyright, { color: palette.mutedForeground }]}>
          © 2026 {BRAND_NAME}
        </Text>
        <View style={styles.legalLinks}>
          {LEGAL.map((id) => (
            <FooterLink key={id} id={id} small />
          ))}
        </View>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  /* the floating tab bar covers the bottom of every page */
  rule: { height: 1, marginHorizontal: 16 },
  main: { gap: 40, paddingHorizontal: 16, paddingTop: 56, paddingBottom: 32 },
  brand: { alignItems: 'flex-start', gap: 12 },
  small: { fontSize: 13, lineHeight: 19.5 },
  blurb: { maxWidth: 256 },
  strong: { fontWeight: '500' },
  heading: { paddingHorizontal: 2, fontSize: 13, lineHeight: 19.5, fontWeight: '600' },
  link: {
    paddingHorizontal: 2,
    paddingVertical: 4,
    fontSize: 13,
    lineHeight: 18.6,
    fontWeight: '500',
  },
  social: { flexDirection: 'row', gap: 8, marginLeft: -8 },
  socialItem: { padding: 8 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderRadius: 999,
    borderWidth: 1,
    paddingVertical: 4,
    paddingLeft: 4,
    paddingRight: 12,
  },
  faces: { flexDirection: 'row' },
  face: { width: 32, height: 32, borderRadius: 16, borderWidth: 2, overflow: 'hidden' },
  overlap: { marginLeft: -8 },
  photo: { width: 28, height: 28 },
  columns: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 40, marginRight: -40 },
  column: { width: '50%', alignItems: 'flex-start', gap: 16 },
  legal: { gap: 12, paddingHorizontal: 16, paddingVertical: 20 },
  copyright: { fontSize: 12, lineHeight: 16 },
  legalLinks: { flexDirection: 'row', flexWrap: 'wrap', gap: 24 },
})
