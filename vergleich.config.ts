import { defineConfig } from '@playwright/test';

// Fotografiert alle Ansichten, einmal vom alten und einmal vom neuen Stand. Aufruf: npm run vergleich
const PORTS = { vorher: 4174, nachher: 4175 };
const states = Object.entries(PORTS).map(([name, port]) => ({
  name,
  port,
  url: `http://localhost:${port}`,
}));

export default defineConfig({
  testDir: 'tests/ansichten',
  outputDir: 'vergleich/ergebnis',
  fullyParallel: true,
  workers: 3,
  timeout: 60_000,
  reporter: 'line',
  use: {
    browserName: 'chromium',
    viewport: { width: 393, height: 659 },
    deviceScaleFactor: 1,
    hasTouch: true,
  },
  projects: states.map(({ name, url }) => ({ name, use: { baseURL: url } })),
  // Vite erlaubt je Ordner nur einen Server. Der alte Stand hat seinen eigenen.
  webServer: states.map(({ name, port, url }) => ({
    command: `npx vite preview --outDir ${name === 'vorher' ? '../vorher' : 'vergleich/nachher'} --port ${port} --strictPort`,
    cwd: name === 'vorher' ? 'vergleich/basis' : '.',
    url,
    reuseExistingServer: false,
  })),
});
