import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  testMatch: '**/gestures-deterministic.spec.ts',
  reporter: 'list',
  workers: 1,
})
