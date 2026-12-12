import { defineConfig } from '@playwright/test'

const port = Number(process.env.AN_ATOMIZED_RELEASE_TEST_PORT ?? 5185)
if (!Number.isInteger(port) || port < 4185 || port > 65535) {
  throw new Error('Use an isolated loopback port between 4185 and 65535.')
}

const baseURL = 'http://127.0.0.1:' + port
export default defineConfig({
  testDir: './tests',
  testMatch: [/muscular-atlas-cumulative\.spec\.ts$/, /skull-challenge\.spec\.ts$/, /progress-persistence\.spec\.ts$/],
  timeout: 90_000,
  expect: { timeout: 15_000 },
  workers: 1,
  reporter: 'list',
  use: { baseURL, launchOptions: { args: ['--enable-unsafe-swiftshader'] } },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port ' + port + ' --strictPort',
    url: baseURL,
    reuseExistingServer: false,
  },
})
