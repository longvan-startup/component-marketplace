/** The three reading pages of the web: install guide, FAQ and terms. */
import { useRef } from 'react'
import { StyleSheet, View } from 'react-native'

import {
  freeCommand,
  proCommand,
  proConfig,
  TOKEN_LINE,
} from '../../../data/catalog/install-commands'
import { useLocale } from '../../../i18n/locale-context'
import { faqCopy } from '../../../i18n/pages/faq'
import { guidesCopy } from '../../../i18n/pages/guides'
import { legalCopy } from '../../../i18n/pages/legal'
import { MIT_TEXT } from '../../../i18n/pages/mit-text'
import { LUVA_PRO_LICENSE_TEXT } from '../../../i18n/pages/pro-license-text'
import { useNav } from '../../../shell/nav/nav-context'
import type { LegalSection } from '../../../shell/nav/routes'
import { WEB_BASE_URL } from '../../../web-url'
import { CodeBlock } from '../../catalog/bench/code/code-parts'
import { CommandBlock } from '../../catalog/bench/code/command-block'
import { DocLink, DocLinks, DocList, DocPage, DocSection, DocStep, DocText } from './doc-parts'
import { FaqList } from './faq-list'

/** Space left between the header and a section opened from the footer. */
const SECTION_GAP = 32

export function GuidesPage() {
  const nav = useNav()
  const { locale } = useLocale()
  const m = guidesCopy[locale]
  return (
    <DocPage title={m.title} lead={m.lead} onBack={nav.back}>
      <DocSection index={1} title={m.needsTitle}>
        <DocList items={m.needs} />
      </DocSection>
      <DocSection index={2} title={m.freeTitle}>
        <DocText>{m.freeBody}</DocText>
        <CommandBlock
          muted
          label={m.copyCommand}
          value={freeCommand(WEB_BASE_URL, 'image-accordion')}
        />
      </DocSection>
      <DocSection index={3} title={m.proTitle}>
        <View style={styles.steps}>
          <DocStep n={1} text={m.proSteps.token}>
            <DocLink label={m.tokenLink} onPress={() => nav.open({ name: 'security' })} />
          </DocStep>
          <DocStep n={2} text={m.proSteps.env}>
            <CommandBlock muted label={m.copyEnv} value={TOKEN_LINE} />
          </DocStep>
          <DocStep n={3} text={m.proSteps.config}>
            <CommandBlock muted label={m.copyConfig} value={proConfig(WEB_BASE_URL)} />
          </DocStep>
          <DocStep n={4} text={m.proSteps.add}>
            <CommandBlock muted label={m.copyCommand} value={proCommand('glass-bubble')} />
          </DocStep>
        </View>
      </DocSection>
      <DocSection index={4} title={m.updateTitle}>
        <DocText>{m.updateBody}</DocText>
      </DocSection>
      <DocLinks>
        <DocLink label={m.faqLink} onPress={() => nav.open({ name: 'faq' })} />
      </DocLinks>
    </DocPage>
  )
}

export function FaqPage() {
  const nav = useNav()
  const { locale } = useLocale()
  const m = faqCopy[locale]
  return (
    <DocPage title={m.title} lead={m.lead} onBack={nav.back}>
      <FaqList items={m.items} />
      <DocLinks>
        <DocLink label={m.guidesLink} onPress={() => nav.open({ name: 'guides' })} />
        <DocLink label={m.pricingLink} onPress={() => nav.open({ name: 'pricing' })} />
      </DocLinks>
    </DocPage>
  )
}

export function LegalPage({
  section: wanted,
  onJump,
}: {
  section?: LegalSection
  /** scrolls the page to this offset */
  onJump: (y: number) => void
}) {
  const nav = useNav()
  const { locale } = useLocale()
  const m = legalCopy[locale]
  const offsets = useRef(new Map<string, number>())
  const jump = (id: string) => onJump((offsets.current.get(id) ?? 0) - SECTION_GAP)
  return (
    <DocPage title={m.title} lead={m.lead} onBack={nav.back}>
      <View accessibilityLabel={m.toc} style={styles.toc}>
        {m.sections.map((section) => (
          <DocLink key={section.id} label={section.title} onPress={() => jump(section.id)} />
        ))}
      </View>
      {m.sections.map((section, index) => (
        <DocSection
          key={section.id}
          index={index + 1}
          title={section.title}
          onLayoutY={(y) => {
            const first = !offsets.current.has(section.id)
            offsets.current.set(section.id, y)
            if (first && section.id === wanted) jump(section.id)
          }}
        >
          <DocList items={section.body} />
          {section.id === 'license' ? (
            <View style={styles.license}>
              <CodeBlock wrap code={LUVA_PRO_LICENSE_TEXT} maxHeight={384} />
              <CodeBlock wrap code={MIT_TEXT} maxHeight={384} />
            </View>
          ) : null}
        </DocSection>
      ))}
    </DocPage>
  )
}

const styles = StyleSheet.create({
  steps: { gap: 24 },
  toc: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 24, marginTop: -16 },
  license: { marginTop: 8, gap: 16 },
})
