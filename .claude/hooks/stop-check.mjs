// Stop: Claude darf nicht mit roten Prüfungen aufhören (Exit 2 schickt die Ausgabe an Claude zurück).
// Läuft nur, wenn sich seit dem letzten grünen Stand etwas geändert hat.
import { execSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const cwd = process.env.CLAUDE_PROJECT_DIR ?? process.cwd();
const marker = join(cwd, '.claude/.last-green');
const git = (args) => execSync(`git ${args}`, { cwd, encoding: 'utf8', maxBuffer: 1e8 });

function fingerprint() {
  const hash = createHash('sha256').update(git('rev-parse HEAD^{tree}')).update(git('diff HEAD'));
  for (const file of git('ls-files --others --exclude-standard -z').split('\0').filter(Boolean)) {
    hash.update(file).update(readFileSync(join(cwd, file)));
  }
  return hash.digest('hex');
}

const now = fingerprint();
if (existsSync(marker) && readFileSync(marker, 'utf8') === now) process.exit(0);

const result = spawnSync(process.execPath, ['scripts/check.mjs'], { cwd, encoding: 'utf8' });
if (result.status !== 0) {
  console.error(
    `Prüfungen sind rot, bitte beheben (npm run check):\n${result.stdout}${result.stderr}`,
  );
  process.exit(2);
}
writeFileSync(marker, now);
