import { defineConfig } from '@playwright/test'

/**
 * Scoped BOT8 effects verification. These are pure module-level tests: no
 * browser, no browser server, no URL override, and no port binding.
 */
export default defineConfig({
  testDir: './tests',
  testMatch: [/effects-adaptation\.spec\.ts$/],
  reporter: 'list',
  workers: 1,
})
