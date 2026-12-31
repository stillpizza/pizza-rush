#!/usr/bin/env node
// Bilder aller Ansichten, links der alte Stand, rechts der neue.
// Aufruf: npm run vergleich -- [--basis=origin/main] [ansicht …], etwa npm run vergleich -- tresen karte
import { chromium } from '@playwright/test';
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync } from 'node:fs';

const args = process.argv.slice(2);
const basis = args.find((arg) => arg.startsWith('--basis='))?.slice(8) ?? 'origin/main';
const views = args.filter((arg) => !arg.startsWith('--'));
const git = (...params) => execFileSync('git', params, { encoding: 'utf8' }).trim();

const run = (command, options = {}) =>
  new Promise((resolve) => {
    const child = spawn(command, {
      shell: true,
      stdio: ['ignore', 'inherit', 'inherit'],
      ...options,
    });
    child.on('close', resolve);
  });

rmSync('vergleich', { recursive: true, force: true });
mkdirSync('vergleich/basis', { recursive: true });
const commit = git('rev-parse', '--verify', `${basis}^{commit}`);
execFileSync('git', ['archive', '-o', 'vergleich/basis.tar', commit]);
execFileSync('tar', ['-xf', '../basis.tar'], { cwd: 'vergleich/basis' });

// Der alte Stand liegt im Projektordner und findet so dieselben Pakete.
const builds = await Promise.all([
  run('npx vite build --logLevel error --outDir ../vorher', {
    cwd: 'vergleich/basis',
    env: { ...process.env, COMMIT: commit },
  }),
  run('npx vite build --logLevel error --outDir vergleich/nachher'),
]);
if (builds.some((code) => code !== 0)) process.exit(1);

const only = views.length > 0 ? ` -g "${views.join('|')}"` : '';
const code = await run(`npx playwright test -c vergleich.config.ts${only}`);

const dir = 'vergleich/bilder';
const files = existsSync(dir) ? readdirSync(dir) : [];
const image = (name, state) => {
  const file = `${name}-${state}.png`;
  const picture = files.includes(file)
    ? `<img src="data:image/png;base64,${readFileSync(`${dir}/${file}`).toString('base64')}">`
    : '<div>nicht erreicht</div>';
  return `<figure>${name}, ${state}${picture}</figure>`;
};
const names = [...new Set(files.map((file) => file.replace(/-(vorher|nachher)\.png$/, '')))];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1660, height: 740 } });
// Zwei Ansichten je Bild: So bleibt auch kleine Schrift lesbar.
for (let i = 0; i < names.length; i += 2) {
  const pair = names.slice(i, i + 2);
  await page.setContent(
    `<style>body{margin:0;background:#eceef1;font:600 20px system-ui;display:flex;gap:16px;padding:14px}
    figure{margin:0;text-align:center}img,div{width:393px;height:659px;display:block;margin-top:8px}</style>` +
      pair.flatMap((name) => [image(name, 'vorher'), image(name, 'nachher')]).join(''),
  );
  await page.waitForFunction(() => [...globalThis.document.images].every((img) => img.complete));
  const target = `vergleich/${pair.join('-')}.png`;
  await page.screenshot({ path: target });
  console.log(target);
}
await browser.close();
process.exit(code);
