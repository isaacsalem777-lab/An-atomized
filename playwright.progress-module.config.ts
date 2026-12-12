import { defineConfig } from '@playwright/test'

/**
 * Pure module-level progress contract proof. No webServer, baseURL, browser route, or port binding is used;
 * reserved port 4173 is never touched.
 */
export default defineConfig({
  testDir: './tests',
  testMatch: [/progress-contract-module\.spec\.ts$/],
  reporter: 'list',
  workers: 1,
})
