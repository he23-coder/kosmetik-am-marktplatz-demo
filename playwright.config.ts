import { defineConfig, devices } from "@playwright/test";

const PUERTO = 8788;
export const BASE = process.env.BASE_URL ?? `http://127.0.0.1:${PUERTO}`;

export default defineConfig({
  testDir: "./tests",
  fullyParallel: false,
  workers: 1,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: [["list"]],
  use: {
    baseURL: BASE,
    locale: "de-DE",
    timezoneId: "Europe/Berlin",
    trace: "off",
    screenshot: "off",
    video: "off",
  },
  projects: [
    { name: "escritorio", use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } } },
    { name: "movil", use: { ...devices["Pixel 5"], viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
  ...(process.env.BASE_URL
    ? {}
    : {
        webServer: {
          command: `PRUEFSTAND=1 npm run build && npx wrangler dev --port ${PUERTO}`,
          url: `http://127.0.0.1:${PUERTO}/`,
          reuseExistingServer: false,
          timeout: 180_000,
        },
      }),
});
