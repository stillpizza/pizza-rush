import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import type { Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import pkg from './package.json' with { type: 'json' };

// Wegwerf-Varianten (siehe /varianten) liegen nur auf ihrem eigenen Branch und werden dort mitgebaut.
const variants = existsSync('varianten')
  ? [
      'varianten/index.html',
      ...readdirSync('varianten', { withFileTypes: true })
        .filter((entry) => entry.isDirectory())
        .map((entry) => `varianten/${entry.name}/index.html`),
    ].filter((file) => existsSync(file))
  : [];

// In der CI kommt der Commit von außen: Pull Requests baut GitHub aus einem eigenen Merge-Commit.
const commit =
  process.env.COMMIT ??
  process.env.GITHUB_SHA ??
  execFileSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' });

const version = `${pkg.version} (${commit.slice(0, 7)})`;

/** Neben dem Spiel liegt seine Version. Ein noch offenes älteres Spiel erkennt daran, dass es eine neue gibt. */
const versionFile: Plugin = {
  name: 'version',
  generateBundle() {
    this.emitFile({
      type: 'asset',
      fileName: 'version.json',
      source: JSON.stringify({ version }),
    });
  },
};

export default defineConfig({
  // Relative Pfade: läuft unter GitHub Pages, in Vorschau-Ordnern und später in einer App-Hülle.
  base: './',
  define: { __VERSION__: JSON.stringify(version) },
  plugins: [versionFile],
  build: {
    chunkSizeWarningLimit: 2000,
    rolldownOptions: { input: ['index.html', ...variants] },
  },
  test: { include: ['tests/unit/**/*.test.ts'] },
});
