import { defineConfig } from '@playwright/test'

/** Browser-free proof for regional lesson moves: module mode, one worker, no server/port. */
export default defineConfig({
  testDir: './tests',
  testMatch: ['**/review-regional-move-credit.spec.ts'],
  reporter: 'list',
  workers: 1,
})
