import { readdirSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

// Die Regeln aus docs/stil.md, die sich am Code ablesen lassen.
const SCENES = 'src/scenes/';
const IMAGES = 'src/images/';
const scenes = readdirSync(SCENES)
  .filter((file) => file !== 'look.ts')
  .map((file) => ({ file, code: readFileSync(SCENES + file, 'utf8') }));
const filesWith = (pattern: RegExp, except = '') =>
  scenes.filter(({ file, code }) => file !== except && pattern.test(code)).map(({ file }) => file);

describe('Designkonzept', () => {
  it('Farben kommen nur aus look.ts', () => {
    expect(filesWith(/0x[\da-f]{6}\b|#[\da-f]{3,8}\b(?=['"`])/i)).toEqual([]);
  });

  it('Text entsteht nur über addText, mit einer der sieben Größen', () => {
    expect(filesWith(/\badd\s*\.text\(|fontSize|setFont/)).toEqual([]);
  });

  it('das Papier einer Tafel kommt nur aus Panel.ts, nur der Bestellzettel hat sein eigenes', () => {
    expect(filesWith(/'panel'/, 'Panel.ts')).toEqual(['TicketDetails.ts']);
  });

  it('alle Knöpfe und Schalter haben dieselbe Form', () => {
    // Größe und runde Ecken der Flächen, ohne Farben, Schatten und Glanz.
    const shape = (file: string) => {
      const svg = readFileSync(IMAGES + file, 'utf8');
      return [
        /<svg[^>]*viewBox="[^"]*"/,
        /<rect x="0.5"[^>]*rx="14.5"/,
        /<rect x="3" y="3"[^>]*rx="12"/,
      ]
        .map((part) => part.exec(svg)?.[0])
        .join();
    };
    const files = readdirSync(IMAGES).filter((file) => /^(button|switch)-/.test(file));
    expect(files.length).toBeGreaterThan(4);
    expect(new Set(files.map(shape)).size).toBe(1);
  });
});
