import { defineConfig } from '@playwright/test'

/**
 * Bot9 full-body loading regression proof. Pure module tests: no browser,
 * no webServer, no baseURL and no port binding. The single browser workload
 * and all shared preview ports remain untouched.
 */
export default defineConfig({
  testDir: './tests',
  testMatch: [/bot9-fullbody-loading\.spec\.ts$/],
  reporter: 'list',
  workers: 1,
})
