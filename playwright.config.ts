import { defineConfig, devices } from "@playwright/test";

const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  "postgres://postgres:postgres@localhost:5433/cpns_test";

export default defineConfig({
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: process.env.CI
    ? [["github"], ["html", { open: "never" }]]
    : [["list"]],
  use: {
    // Port khusus tes — hindari bentrok dengan dev server lain di mesin lokal
    baseURL: "http://localhost:3100",
    trace: "retain-on-failure",
    video: "retain-on-failure",
  },
  projects: [
    {
      name: "e2e",
      testDir: "./e2e",
      testIgnore: /media\//,
      use: { ...devices["Desktop Chrome"] },
    },
    {
      // Project khusus tangkapan layar/GIF untuk PR — tidak dijalankan di CI
      name: "media",
      testDir: "./e2e/media",
      outputDir: "test-results/media",
      use: {
        ...devices["Desktop Chrome"],
        viewport: { width: 1280, height: 800 },
        video: "on",
      },
    },
  ],
  webServer: {
    command: "pnpm start --port 3100",
    url: "http://localhost:3100",
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
    // FITUR_TRYOUT menyala di lingkungan tes agar regresi tryout tetap terjaga
    // E2E_TEST menonaktifkan rate limiting agar login berulang tidak diblokir
    // GOOGLE_CLIENT_ID/SECRET mengaktifkan tombol Google di /daftar dan /masuk
    // E2E_FAKE_GOOGLE dipakai oleh route callback untuk memalsukan profil Google
    env: {
      DATABASE_URL: TEST_DATABASE_URL,
      FITUR_TRYOUT: "1",
      E2E_TEST: "1",
      GOOGLE_CLIENT_ID: "e2e-client",
      GOOGLE_CLIENT_SECRET: "e2e-secret",
      E2E_FAKE_GOOGLE: "1",
    },
  },
});
