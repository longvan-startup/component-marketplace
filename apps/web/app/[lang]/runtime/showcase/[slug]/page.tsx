import { notFound } from 'next/navigation'
import { ShowcaseRuntimeHost } from '../../../../../components/showcase/showcase-runtime-host'
import { GENERATED_REGISTRY_SLUGS } from '../../../../../features/craft/generated/registry-index'

const VALID_SLUGS = new Set<string>(GENERATED_REGISTRY_SLUGS)

export function generateStaticParams() {
  return GENERATED_REGISTRY_SLUGS.map((slug) => ({ slug }))
}

export default async function ShowcaseRuntimeSlugPage({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  if (!VALID_SLUGS.has(slug)) notFound()
  return <ShowcaseRuntimeHost slug={slug} />
}
