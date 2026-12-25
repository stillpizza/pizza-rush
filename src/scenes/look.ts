import type { GameObjects, Scene } from 'phaser';
import fredokaBold from '@fontsource/fredoka/files/fredoka-latin-700-normal.woff2?url';
import fredoka from '@fontsource/fredoka/files/fredoka-latin-600-normal.woff2?url';
import type { Stage } from '../core/oven';
import { addImage } from '../images';
import { PIXELS } from '../screen';

// Stil „Plastisch“, siehe docs/stil.md. Die Bilder selbst liegen in src/images/.

/** Text ist mindestens doppelt so fein wie die Fläche, damit kleine Schrift klar bleibt. */
const resolution = Math.max(2, PIXELS);
export const FONT = { fontFamily: 'Fredoka, system-ui, sans-serif', resolution };
export const TITLE_FONT = { ...FONT, fontFamily: '"Fredoka Bold", system-ui, sans-serif' };
/** Fredoka kennt Haken und Kreuz nicht. */
const SYMBOL_FONT = { fontFamily: 'system-ui, sans-serif', fontStyle: 'bold', resolution };

export function loadFonts(scene: Scene): void {
  scene.load.font('Fredoka', fredoka, 'woff2');
  scene.load.font('Fredoka Bold', fredokaBold, 'woff2');
}

export const TEXT = {
  dark: '#3b1d10',
  light: '#fff1d8',
  glow: '#ffd9a0',
  outline: '#4a1206',
  good: '#c9f283',
  bad: '#ffb09c',
  star: '#ffdc6b',
};
export const DARK_WOOD = 0x3b1d10;
/** Wischspur und Treffer. */
export const LIGHT = 0xfff3d0;
export const MOLD_GREEN = 0xa4d92e;

/** Größe eines ausgerollten Bodens. */
export const PIZZA_SIZE = [88, 42] as const;

/** Bräunung der Zutaten, Feld der Backleiste und Symbol je Backstufe. Ein Kreuz heißt: so nicht zu verkaufen. */
export const STAGE_LOOK: Record<Stage, { tint: number; bar: number; symbol: string; ink: string }> =
  {
    raw: { tint: 0xffffff, bar: 0xf6e3c0, symbol: '✕', ink: TEXT.dark },
    half: { tint: 0xf8e6cc, bar: 0xf0bd63, symbol: '½', ink: TEXT.dark },
    done: { tint: 0xe2bb90, bar: 0xd98530, symbol: '✓', ink: '#ffffff' },
    browned: { tint: 0xa87a54, bar: 0x87481a, symbol: '✓✓', ink: '#ffffff' },
    burnt: { tint: 0x40302a, bar: 0x241512, symbol: '✕', ink: '#ff9d8a' },
  };

/** Rundes Symbol einer Backstufe. An der Pizza und auf dem Bestellzettel sieht es gleich aus. */
export interface StageBadge {
  readonly parts: [GameObjects.Image, GameObjects.Text];
  show(stage: Stage): void;
}

const BADGE_RADIUS = 14;

export function createBadge(scene: Scene, x: number, y: number, radius = BADGE_RADIUS): StageBadge {
  const disc = addImage(scene, 'badge-raw', x, y, radius / BADGE_RADIUS);
  const symbol = scene.add
    .text(x, y, '', { ...SYMBOL_FONT, fontSize: `${radius + 1}px` })
    .setOrigin(0.5);
  return {
    parts: [disc, symbol],
    show(stage) {
      const look = STAGE_LOOK[stage];
      disc.setTexture(`badge-${stage}`);
      symbol.setText(look.symbol).setColor(look.ink);
    },
  };
}
