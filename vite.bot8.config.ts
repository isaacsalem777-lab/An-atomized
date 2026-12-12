import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/**
 * Optional BOT8 preview build only. It defines no dev server, host, or port and
 * is not used by the scoped Playwright config. The shipped vite.config.ts is
 * unchanged.
 */
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist-bot8-effects',
    rollupOptions: {
      input: { effects: 'effects-preview.html' },
    },
  },
})
