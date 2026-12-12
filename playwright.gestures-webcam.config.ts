import { defineConfig, devices } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  testMatch: '**/gestures-webcam.spec.ts',
  reporter: 'list',
  workers: 1,
  use: {
    baseURL: 'http://127.0.0.1:4203',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4203 --strictPort',
    url: 'http://127.0.0.1:4203',
    reuseExistingServer: false,
    timeout: 30_000,
  },
})
