import { defineConfig, devices } from '@playwright/test';

const port = 4173;

// The suite runs against the static export (out/) served on loopback, exactly
// what GitHub Pages publishes. `make e2e` builds first and runs this in the
// pinned Playwright image; its tag must equal the @playwright/test version.
export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: [['list']],
  use: { baseURL: `http://127.0.0.1:${port}` },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    command: 'node e2e/serve.mjs',
    url: `http://127.0.0.1:${port}/en/`,
    reuseExistingServer: false,
    env: { PORT: String(port) },
  },
});
