import { defineConfig } from '@playwright/test'

/**
 * Bot3 stable checkpoint-key proofs. Pure module tests: no browser, no web
 * server and no port binding. Safe to run without a browser workload slot.
 */
export default defineConfig({
  testDir: './tests',
  testMatch: ['**/bot3-checkpoint-keys.spec.ts'],
  reporter: 'list',
  workers: 1,
})
