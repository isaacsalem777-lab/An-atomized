import { defineConfig } from '@playwright/test'

/**
 * Bot1 scoped catalog/profile tests are pure data-layer checks. This config intentionally has no webServer so
 * verification never touches the reserved port 4173 or any Codex/QA listener.
 */
export default defineConfig({
  testDir: './tests',
  testMatch: [/muscular-(catalog|profiles|mesh-associations)\.spec\.ts$/, /anatomy-identity\.spec\.ts$/],
  reporter: 'list',
  workers: 1,
})
