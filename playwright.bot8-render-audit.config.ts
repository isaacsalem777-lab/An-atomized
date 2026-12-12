import { defineConfig, devices } from '@playwright/test'

/**
 * Bot8 — MYSTERIO scoped rendering audit only.
 * Does not start or stop a server. Run only with an authorized shared preview
 * and one Playwright worker; BOT8_BASE_URL overrides the default preview URL.
 */
export default defineConfig({
  testDir: './tests',
  testMatch: '**/bot8-render-audit.spec.ts',
  reporter: 'list',
  workers: 1,
  outputDir: 'test-results/bot8-render-audit',
  use: {
    baseURL: process.env.BOT8_BASE_URL ?? 'http://127.0.0.1:4318',
    trace: 'off',
    reducedMotion: 'reduce',
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
})
