import { defineConfig, devices } from '@playwright/test';

const PORT = 3100; // inny port niż `npm run dev` (3000), żeby testy nie kolidowały z pracą nad aplikacją

export default defineConfig({
  testDir: './tests',
  timeout: 30_000,
  expect: { timeout: 7_000 },
  fullyParallel: false,
  workers: 1, // wszystkie testy korzystają z jednej bazy SQLite – wykonujemy je po kolei
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
  },

  projects: [
    { name: 'desktop', testIgnore: /mobile\.spec\.js/, use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', testMatch: /mobile\.spec\.js/, use: { ...devices['Pixel 7'] } },
  ],

  // Playwright sam buduje i uruchamia aplikację w wersji PRODUKCYJNEJ na osobnej, czystej bazie testowej.
  webServer: {
    command: `node scripts/reset-test-db.mjs && npm run build && npm run start -- -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 240_000,
    env: { DATABASE_PATH: './data/test.db' },
  },
});
