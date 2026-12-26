import { defineConfig, devices } from '@playwright/test'
import { BASE_URL } from './e2e/support/stack'

/** Browser tests. `bun run test:e2e` builds the apps and runs them; see e2e/AGENTS.md. */
export default defineConfig({
  testDir: 'e2e',
  // Not *.test.ts or *.spec.ts: `bun test` would pick those up.
  testMatch: '**/*.e2e.ts',
  outputDir: 'e2e/.output/results',
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  // One API and one database serve every test.
  workers: 1,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: BASE_URL,
    locale: 'vi-VN',
    // Skips the splash screen and the entry animations.
    contextOptions: { reducedMotion: 'reduce' },
    screenshot: 'only-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'bun e2e/support/serve.ts',
    // Goes through the web app and, server-side, the API and the database.
    url: `${BASE_URL}/api/health/db`,
    timeout: 60_000,
    reuseExistingServer: false,
    gracefulShutdown: { signal: 'SIGTERM', timeout: 5_000 },
    stdout: 'pipe',
  },
})
