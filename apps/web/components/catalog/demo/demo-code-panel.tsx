'use client'

import type { ApiMode, CatalogItem } from '../../../features/catalog/catalog-source'
import type { DemoGuide } from '../../../features/demo/demo-manifest'
import { useMessages } from '../../../i18n/client'
import { InstallCommand } from '../popup/install-command'
import { DemoGuideContent } from './demo-guide-content'
import { DemoSourceFiles } from './demo-source-files'

export function DemoCodePanel({
  item,
  guide,
  sourceMode,
}: {
  item: CatalogItem
  guide: DemoGuide
  sourceMode: ApiMode
}) {
  const m = useMessages().demo.popup
  return (
    <div className="h-full min-h-0 overflow-y-auto">
      <div className="mx-auto flex max-w-5xl flex-col gap-7 p-4 sm:p-6 lg:p-8">
        <header className="border-b border-border pb-5">
          <h3 className="text-xl font-semibold tracking-tight">{m.use(item.name)}</h3>
          <p className="mt-2 max-w-3xl text-sm leading-6 text-muted-foreground">{item.summary}</p>
        </header>
        <DemoGuideContent guide={guide} />
        <InstallCommand item={item} sourceMode={sourceMode} />
        <DemoSourceFiles item={item} sourceMode={sourceMode} />
      </div>
    </div>
  )
}
