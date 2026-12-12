import { defineConfig } from '@playwright/test'

/**
 * Bot3 deterministic resume/migration proofs. Pure module tests: no browser,
 * no web server, no port binding. Safe to run without a browser workload slot.
 */
export default defineConfig({
  testDir: './tests',
  testMatch: ['**/bot3-resume-checkpoint.spec.ts', '**/bot3-progress-migration.spec.ts'],
  reporter: 'list',
  workers: 1,
})
