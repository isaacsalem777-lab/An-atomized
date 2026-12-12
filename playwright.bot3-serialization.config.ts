import { defineConfig } from '@playwright/test'

/** Browser-free checkpoint serialization proofs: module mode, one worker, no server/port. */
export default defineConfig({
  testDir: './tests',
  testMatch: ['**/bot3-checkpoint-serialization.spec.ts'],
  reporter: 'list',
  workers: 1,
})
