#!/usr/bin/env node
// Macht aus einem Rohbild (ChatGPT) eine spielfertige Datei: prüft die Transparenz, schneidet den
// leeren Rand ab, verkleinert und speichert als WebP unter public/bilder/.
// Aufruf: npm run bild -- <rohbild> <name> [--max=512] [--deckend]
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';

const args = process.argv.slice(2);
const [source, name] = args.filter((arg) => !arg.startsWith('--'));
const max = Number(args.find((arg) => arg.startsWith('--max='))?.slice(6) ?? 512);
const opaque = args.includes('--deckend');

function fail(message) {
  console.error(message);
  process.exit(1);
}

if (!source || !/^[a-z0-9-]+$/.test(name ?? '') || !(max > 0)) {
  fail('Aufruf: npm run bild -- <rohbild> <name-in-kleinbuchstaben> [--max=512] [--deckend]');
}

let image = sharp(source);
if (!opaque) {
  // ChatGPT malt manchmal ein Schachbrett statt echter Transparenz.
  const { width, height } = await image.metadata();
  const alpha = await sharp(source).ensureAlpha().extractChannel('alpha').raw().toBuffer();
  const corners = [0, width - 1, (height - 1) * width, height * width - 1];
  if (corners.some((index) => alpha[index] > 10)) {
    fail('Hintergrund ist nicht transparent. Neu als PNG mit transparentem Hintergrund anfordern.');
  }
  image = image.trim({ background: { r: 0, g: 0, b: 0, alpha: 0 }, threshold: 10 });
}

mkdirSync('public/bilder', { recursive: true });
const target = `public/bilder/${name}.webp`;
const info = await image
  .resize({ width: max, height: max, fit: 'inside', withoutEnlargement: true })
  .webp({ quality: 88, alphaQuality: 95 })
  .toFile(target);
console.log(`${target}: ${info.width}×${info.height}, ${Math.ceil(info.size / 1024)} KB`);
