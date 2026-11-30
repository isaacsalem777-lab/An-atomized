import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  testMatch: [/canonicalAssetCache\.spec\.ts$/],
  reporter: 'list',
  workers: 1,
})
