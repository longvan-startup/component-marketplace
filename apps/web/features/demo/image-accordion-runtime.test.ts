import { expect, test } from 'bun:test'
import { readFile } from 'node:fs/promises'
import { getImageAccordionSamples } from '@marketplace/web-kit/catalog/stage/image-accordion-data'
import { LocaleProvider } from '@marketplace/web-kit/i18n/locale'
import { type ComponentProps, createElement, type ReactNode } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { ImageAccordionRuntime } from './image-accordion-runtime'

/** Components read their wording from the provider, as under app/[lang]. */
const inVietnamese = (node: ReactNode) =>
  createElement(LocaleProvider, { locale: 'vi' } as ComponentProps<typeof LocaleProvider>, node)

test('sandboxed runtime includes styles for the interactive five-panel gallery', () => {
  const html = renderToStaticMarkup(
    inVietnamese(createElement(ImageAccordionRuntime, { items: getImageAccordionSamples() })),
  )

  expect(html.match(/<img\b/g)?.length).toBe(5)
  expect(html).toContain('<style>')
  expect(html).toContain('.luva-image-accordion__panels')
  expect(html).toContain('.luva-image-accordion__panel:focus-visible')
  expect(html).toContain('prefers-reduced-motion: reduce')
})

test('published CSS keeps its original timing while the sandbox preview uses the measured timing', async () => {
  const html = renderToStaticMarkup(
    inVietnamese(createElement(ImageAccordionRuntime, { items: getImageAccordionSamples() })),
  )
  const css = await readFile(
    new URL('../../components/catalog/image-accordion.css', import.meta.url),
    'utf8',
  )

  expect(css).toContain('transition: flex-grow 720ms var(--panel-easing)')
  expect(html).toContain('transition: flex-grow 420ms var(--panel-easing)')
})
