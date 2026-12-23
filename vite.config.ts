import { existsSync, readdirSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

// Wegwerf-Varianten (siehe /varianten) liegen nur auf ihrem eigenen Branch und werden dort mitgebaut.
const variants = existsSync('varianten')
  ? [
      'varianten/index.html',
      ...readdirSync('varianten', { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => `varianten/${entry.name}/index.html`),
    ].filter((file) => existsSync(file))
  : [];

export default defineConfig({
  // Relative Pfade: läuft unter GitHub Pages, in Vorschau-Ordnern und später in einer App-Hülle.
  base: './',
  build: {
    chunkSizeWarningLimit: 2000,
    rolldownOptions: { input: ['index.html', ...variants] },
  },
  test: { include: ['tests/unit/**/*.test.ts'] },
});
