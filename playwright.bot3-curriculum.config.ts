import { defineConfig } from '@playwright/test'

// Bot3 scoped curriculum harness. Pure data tests: no browser, no web server,
// and no preview port. Port 4173 is reserved and untouched.
export default defineConfig({
  testDir: './tests',
  testMatch: '**/muscular-curriculum.spec.ts',
  reporter: 'list',
  workers: 1,
})
