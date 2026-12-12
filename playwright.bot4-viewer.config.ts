import { defineConfig } from '@playwright/test'

/**
 * Bot4 scoped viewer/loader proof. These are pure data/module tests: no browser,
 * no webServer, no baseURL, and no port binding. Port 4173 is untouched.
 */
export default defineConfig({
  testDir: './tests',
  testMatch: [/bot4-viewer-loader\.spec\.ts$/],
  reporter: 'list',
  workers: 1,
})
