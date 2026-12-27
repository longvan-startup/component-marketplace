/** Draft components the admin pages show in mock mode, beside the published
 * catalog fixtures. Shaped like the shared `componentSchema`. */

import type { CatalogComponent } from '@marketplace/shared'

export const MOCK_ADMIN_DRAFTS: CatalogComponent[] = [
  {
    id: '0d6c1f8e-5b0a-4f7e-9d3c-2a1b8c7d6e5f',
    slug: 'liquid-tab-bar',
    name: 'Liquid Tab Bar',
    summary: 'Tab bar with a pill that flows between items.',
    description: 'A tab bar whose active pill stretches and settles as it moves to the chosen tab.',
    category: 'react-component',
    tags: ['tabs', 'navigation'],
    latestVersion: '0.3.0',
    author: 'van',
    isPublished: false,
    accessTier: 'pro',
  },
  {
    id: '6a2e9f41-7c3b-4d8e-a1f2-9b8c7d6e5f40',
    slug: 'orbit-loader',
    name: 'Orbit Loader',
    summary: 'Loading indicator made of orbiting dots.',
    description:
      'Dots orbit a centre point while a request runs; settles into a check when it ends.',
    category: 'animation',
    tags: ['loading'],
    latestVersion: '0.1.0',
    author: 'van',
    isPublished: false,
    accessTier: 'free',
  },
  {
    id: 'c3d4e5f6-a7b8-4c9d-8e1f-2a3b4c5d6e7f',
    slug: 'palette-extractor',
    name: 'Palette Extractor',
    summary: 'Pulls a colour palette out of an image.',
    description: 'Reads an image in the browser and returns its main colours as design tokens.',
    category: 'tool',
    tags: ['color', 'image'],
    latestVersion: '0.2.1',
    author: 'luva',
    isPublished: false,
    accessTier: 'pro',
  },
]
