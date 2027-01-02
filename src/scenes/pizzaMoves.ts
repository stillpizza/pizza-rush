import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../core/flight';
import { CRUST_RADIUS } from '../core/spread';
import { scaleOf, type Angle } from '../pizza/canvas';
import { VARIANT } from '../variante';

/** Mitte des Ausrollbereichs. Dort liegt die Pizza beim Belegen. */
export const PIZZA_SPOT = { x: 196.5, y: 214 };
/** Beim Zubereiten von schräg oben. */
export const PREP_ANGLE: Angle = { width: 332, squash: 0.6, edge: VARIANT ? 9.5 : 12.5 };

/** Größe der Pizza in diesem Winkel, ohne ihren Schatten. */
export function sizeOf(angle: Angle): { width: number; height: number } {
  const width = 2 * CRUST_RADIUS * scaleOf(angle);
  return { width, height: width * angle.squash + angle.edge };
}
const PIZZA_SIZE = sizeOf(PREP_ANGLE);

/**
 * Berührt etwas dieser Größe auf dem Weg von `from` nach `to` den ausgerollten Boden?
 * Auch der Weg zählt: Ein schneller Zug überspringt den Boden sonst zwischen zwei Meldungen.
 */
export function touchesPizza(from: Point, to: Point, size: readonly [number, number]): boolean {
  for (let part = 1; part <= 10; part++) {
    const x = from.x + ((to.x - from.x) * part) / 10;
    const y = from.y + ((to.y - from.y) * part) / 10;
    const away = Math.hypot(
      (x - PIZZA_SPOT.x) / ((PIZZA_SIZE.width + size[0]) / 2),
      (y - PIZZA_SPOT.y) / ((PIZZA_SIZE.height + size[1]) / 2),
    );
    if (away <= 1) return true;
  }
  return false;
}

/** Die Pizza fliegt auf den Knopf der Station, an der es mit ihr weitergeht. */
export function sendPizza(scene: Scene, root: GameObjects.Container, x: number): void {
  // Raus aus der Ebene ihrer Station, damit sie auch nach einem Wechsel zu sehen bleibt.
  root.addToDisplayList();
  scene.tweens.add({
    targets: root.setDepth(13),
    x,
    y: 598,
    scale: 0.17,
    alpha: 0.3,
    duration: 320,
    ease: 'Quad.easeIn',
    onComplete: () => root.destroy(),
  });
}

/** Die Pizza ist verloren und fällt aus dem Bild. */
export function dropPizza(scene: Scene, root: GameObjects.Container): void {
  scene.tweens.add({
    targets: root,
    angle: 35,
    y: root.y + 330,
    duration: 700,
    ease: 'Quad.easeIn',
    onComplete: () => root.destroy(),
  });
}
