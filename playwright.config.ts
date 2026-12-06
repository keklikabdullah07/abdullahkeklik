import { defineConfig, devices } from "@playwright/test";

// CI'da ortam değişkeni tanımlı değilse Playwright kendi indirdiği tarayıcıyı kullanır.
// Yerel makinede indirme yapmadan mevcut Chrome'u kullanmak için:
//   PLAYWRIGHT_EXECUTABLE_PATH=/usr/bin/google-chrome npx playwright test
const PORT = process.env.PORT ?? "3042";
const BASE_URL = process.env.BASE_URL ?? `http://localhost:${PORT}`;
const executablePath = process.env.PLAYWRIGHT_EXECUTABLE_PATH || undefined;

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "list",
  use: {
    baseURL: BASE_URL,
    trace: "on-first-retry",
    launchOptions: executablePath ? { executablePath } : {},
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: {
    command: `npx next dev -H 0.0.0.0 -p ${PORT}`,
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120000,
  },
});
