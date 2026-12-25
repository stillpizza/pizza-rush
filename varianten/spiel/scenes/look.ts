import type { GameObjects, Scene } from 'phaser';
import type { Stage } from '../../../src/core/oven';
import { R, T } from '../theme';

export const FONT = { ...T.font, resolution: Math.max(2, R) };
export const PIZZA_SIZE = [88, 42] as const;
export const SAUCE_SIZE = [74, 31] as const;
export const STAGE_LOOK = T.stages;

export const pic = (scene: Scene, key: string, x: number, y: number) =>
  scene.add.image(x, y, key).setScale(1 / R);
/** Unscharf wird nichts: Die Kamera zeigt 390 × 844 Punkte in voller Auflösung. */
export const sharp = (scene: Scene) => scene.cameras.main.setOrigin(0).setZoom(R);

export interface StageBadge { readonly parts: [GameObjects.Arc, GameObjects.Text]; show(stage: Stage): void }
export function createBadge(scene: Scene, x: number, y: number, radius = 14): StageBadge {
  const circle = scene.add.circle(x, y, radius).setStrokeStyle(2, T.color.badgeLine);
  const symbol = scene.add.text(x, y, '', { fontFamily: 'system-ui, sans-serif', fontStyle: 'bold', resolution: 3, fontSize: `${radius + 1}px` }).setOrigin(0.5);
  return { parts: [circle, symbol], show(stage) {
    const look = STAGE_LOOK[stage];
    circle.setFillStyle(look.badge); symbol.setText(look.symbol).setColor(look.ink);
  } };
}
