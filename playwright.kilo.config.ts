import { defineConfig } from '@playwright/test'

/**
 * Kilo consumer-patch proof. Pure module-level tests only; no browser,
 * server, fixed address, or port binding is configured.
 */
export default defineConfig({
  testDir: './tests',
  testMatch: '**/kilo-consumer.spec.ts',
  reporter: 'list',
  workers: 1,
})
