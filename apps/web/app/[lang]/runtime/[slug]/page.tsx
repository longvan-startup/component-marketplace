import { notFound } from 'next/navigation'
import { GENERATED_CRAFT_RUNTIME } from '../../../../features/craft/generated/registry-index'
import { CraftRuntimeHost } from '../../../../features/craft/runtime-host'

export function generateStaticParams() {
  return Object.keys(GENERATED_CRAFT_RUNTIME).map((slug) => ({ slug }))
}

export default async function CraftRuntimeDynamicPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  if (!(slug in GENERATED_CRAFT_RUNTIME)) {
    notFound()
  }
  return <CraftRuntimeHost slug={slug} />
}
