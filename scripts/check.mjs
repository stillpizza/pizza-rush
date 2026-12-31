#!/usr/bin/env node
// Schnelle Pflichtprüfungen, parallel. Zeigt nur die Ausgabe fehlgeschlagener Prüfungen.
import { spawn } from 'node:child_process';

const checks = ['format:check', 'lint', 'typecheck', 'knip', 'test', 'spec:check'];
const env = { ...process.env, OPENSPEC_TELEMETRY: '0' };

const run = (name) =>
  new Promise((resolve) => {
    let output = '';
    const child = spawn(`npm run --silent ${name}`, { shell: true, env });
    child.stdout.on('data', (data) => (output += data));
    child.stderr.on('data', (data) => (output += data));
    child.on('close', (code) => resolve({ name, ok: code === 0, output }));
  });

const results = await Promise.all(checks.map(run));
for (const { name, ok, output } of results) {
  console.log(`${ok ? 'ok    ' : 'FEHLER'} ${name}`);
  if (!ok) console.log(output.trim().split('\n').slice(-40).join('\n'));
}
process.exit(results.every((result) => result.ok) ? 0 : 1);
