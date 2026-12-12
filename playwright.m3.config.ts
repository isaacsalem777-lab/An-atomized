import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './tests',
  testMatch: '**/m3-muscular.spec.ts',
  workers: 1,
  reporter: 'list',
  use: {
    baseURL: 'http://127.0.0.1:4197',
    launchOptions: { args: ['--enable-unsafe-swiftshader'] },
  },
})
