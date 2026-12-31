import { defineConfig, devices } from '@playwright/test';

// Ein zweiter Arbeitsordner kann mit eigenem Port gleichzeitig testen.
const port = process.env.E2E_PORT ?? '4173';
const url = `http://localhost:${port}`;

// Halbe Auflösung: Ohne Grafikkarte belegt jedes Spiel sonst vier Prozessorkerne, und Eingaben kommen
// zu spät an. Die volle Auflösung prüft sharpness.spec.ts.
const deviceScaleFactor = 0.5;

export default defineConfig({
  testDir: 'tests/e2e',
  fullyParallel: true,
  // Mehr Browser gleichzeitig machen das Spiel so langsam, dass die Zeiten nicht mehr stimmen.
  workers: process.env.CI ? 2 : 3,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',
  use: {
    baseURL: url,
    // Ohne Film: Ihn aufzunehmen, bremst das Spiel so sehr, dass die Zeiten nicht mehr stimmen.
    trace: { mode: 'retain-on-failure', screenshots: false },
    screenshot: 'only-on-failure',
  },
  projects: [
    // WebKit kommt Safari am nächsten, ersetzt aber nicht den Test auf dem echten iPhone.
    { name: 'iphone', use: { ...devices['iPhone 15'], deviceScaleFactor } },
    { name: 'desktop', use: { ...devices['Desktop Chrome'], deviceScaleFactor } },
  ],
  webServer: {
    command: `npm run build && npm run preview -- --port ${port} --strictPort`,
    url,
    reuseExistingServer: false,
  },
});
