import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: './src/tests',
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:4321',
    browserName: 'chromium'
  },
  webServer: {
    command: 'pnpm dev --host localhost',
    url: 'http://localhost:4321/',
    reuseExistingServer: false,
    timeout: 60000
  }
});
