import { defineConfig, devices } from "@playwright/test";

// CI'da ortam değişkeni tanımlı değilse Playwright kendi indirdiği tarayıcıyı kullanır.
// Yerel makinede indirme yapmadan mevcut Chrome'u kullanmak için:
//   PLAYWRIGHT_EXECUTABLE_PATH=/usr/bin/google-chrome npx playwright test
// PORT yerine E2E_PORT kullanılır: host/CI ortamındaki PORT değişkeniyle çakışmasın.
const E2E_PORT = process.env.E2E_PORT ?? "3042";
const BASE_URL = process.env.BASE_URL ?? `http://127.0.0.1:${E2E_PORT}`;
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
  // BASE_URL verildiginde sunucu harici olarak calistirilir; webServer tanimlanmaz.
  webServer: process.env.BASE_URL
    ? undefined
    : {
        command: `npx next dev -H 127.0.0.1 -p ${E2E_PORT}`,
        url: BASE_URL,
        reuseExistingServer: !process.env.CI,
        timeout: 120000,
      },
});
