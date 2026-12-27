import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../core/flight';
import type { Ingredient } from '../core/ingredients';
import { addImage } from '../images';

/** Mitte des Ausrollbereichs. Dort liegt die Pizza beim Belegen. */
export const PIZZA_SPOT = { x: 197, y: 286 };
/** Größe eines ausgerollten Bodens. Sein Bild ist wegen des Schattens etwas größer. */
export const PIZZA_SIZE = { width: 215, height: 102 };
export const PIZZA_IMAGE_WIDTH = 244;
/** So viel kleiner als im Flug liegt eine Zutat auf der Pizza. */
export const TOPPING_SCALE = 0.67;

/** Plätze der Zutaten, gemessen von der Mitte der Pizza. Jede sucht sich ihren selbst. */
const TOPPING_SPOTS: readonly Point[] = [
  { x: -38, y: -17 },
  { x: 27, y: -21 },
  { x: -2, y: 9 },
  { x: 59, y: -6 },
  { x: -70, y: -2 },
  { x: 35, y: 14 },
  { x: -38, y: 14 },
  { x: -5, y: -26 },
];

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

export const toppingSpot = (index: number): Point => TOPPING_SPOTS[index % TOPPING_SPOTS.length]!;

export function createTopping(scene: Scene, kind: Ingredient, index: number): GameObjects.Image {
  const { x, y } = toppingSpot(index);
  return addImage(scene, kind, x, y, TOPPING_SCALE);
}

export interface PizzaView {
  root: GameObjects.Container;
  base: GameObjects.Image;
  toppings: GameObjects.Image[];
}

/** Eine belegte Pizza an der Stelle, an der sie eben noch auf der Arbeitsfläche lag. */
export function createPizza(scene: Scene, kinds: readonly Ingredient[]): PizzaView {
  const base = addImage(scene, 'pizza-raw', 0, 0);
  const toppings = kinds.map((kind, i) => createTopping(scene, kind, i));
  const root = scene.add.container(PIZZA_SPOT.x, PIZZA_SPOT.y, [base, ...toppings]);
  return { root, base, toppings };
}

/** Die Pizza fliegt auf den Knopf der Station, an der es mit ihr weitergeht. */
export function sendPizza(scene: Scene, root: GameObjects.Container, x: number): void {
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
