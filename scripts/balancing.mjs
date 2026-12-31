#!/usr/bin/env node
// Lässt gedachte Spieler jeden Tag viele Male durchspielen und zeigt Sterne, Gewinn und Leerlauf.
// Aufruf: npm run balancing -- [--runden=200] [tag …], etwa npm run balancing -- 1.4 1.5 endlos
import { runnerImport } from 'vite';

const args = process.argv.slice(2);
const rounds = Number(args.find((arg) => arg.startsWith('--runden='))?.split('=')[1] ?? 200);
const days = args.filter((arg) => !arg.startsWith('--'));
if (!Number.isInteger(rounds) || rounds < 1) throw new Error('--runden braucht eine ganze Zahl');

const { module } = await runnerImport('./tools/simulate.ts', {
  configFile: false,
  logLevel: 'error',
});
const rows = module.simulate(rounds, days);
if (rows.length === 0) throw new Error(`Unbekannter Tag: ${days.join(' ')}`);
// Getrennt, damit sich zwei Läufe zeilenweise vergleichen lassen.
for (const endless of [false, true]) {
  const part = rows.filter(({ Tag }) => (Tag === 'endlos') === endless);
  if (part.length > 0) console.table(part);
}
