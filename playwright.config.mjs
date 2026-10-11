import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests/browser', timeout: 60000, workers: 1,
  use: { baseURL: 'http://127.0.0.1:3114', browserName: 'chromium', channel: 'msedge', headless: true, actionTimeout: 10000, trace: 'retain-on-failure' },
  webServer: { command: 'npm run dev -- --port 3114', url: 'http://127.0.0.1:3114/editor-v4-test', timeout: 120000, reuseExistingServer: false, env: { EDITOR_V4_TEST: '1', NEXT_BUILD_DIR: '.next-editor-v4-test' } }
});
