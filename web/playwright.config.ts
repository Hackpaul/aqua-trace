import { defineConfig } from '@playwright/test'

export default defineConfig({
  testDir: './e2e',
  projects: [390, 1440].map(width => ({
    name: String(width),
    use: { viewport: { width, height: 850 } },
  })),
  use: { baseURL: 'http://127.0.0.1:4173' },
  webServer: {
    command: 'npm run dev -- --host 127.0.0.1 --port 4173 --strictPort',
    url: 'http://127.0.0.1:4173',
  },
})
