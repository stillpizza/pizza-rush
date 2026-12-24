import type { GameObjects, Scene } from 'phaser';
import type { Ingredient } from '../core/ingredients';
import type { Stage } from '../core/oven';

/** Platzhalter-Optik, die mehrere Teile des Spiels gemeinsam nutzen. */
export const FONT = { fontFamily: 'system-ui, sans-serif', fontStyle: 'bold', resolution: 3 };
export const RAW_DOUGH = 0xf3dfb8;
export const RAW_SAUCE = 0xf0604f;
/** Größe eines ausgerollten Bodens und seiner Sauce. */
export const PIZZA_SIZE = [88, 42] as const;
export const SAUCE_SIZE = [74, 31] as const;

// Platzhalter, bis es eigene Bilder gibt.
export const ICONS: Record<Ingredient, string> = {
  tomato: '🍅',
  mushroom: '🍄',
  cheese: '🧀',
  bacon: '🥓',
};
/** Platzhalter für Bräunung und Symbol. Ein Kreuz heißt: so nicht zu verkaufen. */
export const STAGE_LOOK: Record<
  Stage,
  { dough: number; sauce: number; tint: number; badge: number; symbol: string; ink: string }
> = {
  raw: {
    dough: RAW_DOUGH,
    sauce: RAW_SAUCE,
    tint: 0xffffff,
    badge: 0xfff4dc,
    symbol: '✕',
    ink: '#5c150b',
  },
  half: {
    dough: 0xe6bd78,
    sauce: 0xdc4a38,
    tint: 0xf2e0c8,
    badge: 0xf5cf7a,
    symbol: '½',
    ink: '#5c150b',
  },
  done: {
    dough: 0xc98a45,
    sauce: 0xb93a26,
    tint: 0xd9b48c,
    badge: 0xd98a2b,
    symbol: '✓',
    ink: '#ffffff',
  },
  browned: {
    dough: 0x8a5426,
    sauce: 0x84291a,
    tint: 0xa87a50,
    badge: 0x7a3f14,
    symbol: '✓✓',
    ink: '#ffffff',
  },
  burnt: {
    dough: 0x2b1c14,
    sauce: 0x1d110c,
    tint: 0x3a2a22,
    badge: 0x111111,
    symbol: '✕',
    ink: '#ff8f7a',
  },
};

/** Rundes Symbol einer Backstufe. An der Pizza und auf dem Bestellzettel sieht es gleich aus. */
export interface StageBadge {
  readonly parts: [GameObjects.Arc, GameObjects.Text];
  show(stage: Stage): void;
}

export function createBadge(scene: Scene, x: number, y: number, radius = 14): StageBadge {
  const circle = scene.add.circle(x, y, radius).setStrokeStyle(2, 0xffe9c7);
  const symbol = scene.add.text(x, y, '', { ...FONT, fontSize: `${radius + 1}px` }).setOrigin(0.5);
  return {
    parts: [circle, symbol],
    show(stage) {
      const look = STAGE_LOOK[stage];
      circle.setFillStyle(look.badge);
      symbol.setText(look.symbol).setColor(look.ink);
    },
  };
}
