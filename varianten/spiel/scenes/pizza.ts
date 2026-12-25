import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../../../src/core/flight';
import type { Ingredient } from '../../../src/core/ingredients';
import { PIZZA_SIZE, pic } from './look';
import { R } from '../theme';

/** Mitte des Ausrollbereichs. Dort liegt die Pizza beim Belegen. */
export const PIZZA_SPOT = { x: 190, y: 772 };
export const TOPPING_SIZE = 24;

/**
 * Berührt etwas dieser Größe auf dem Weg von `from` nach `to` den ausgerollten Boden?
 * Auch der Weg zählt: Ein schneller Zug überspringt den Boden sonst zwischen zwei Meldungen.
 */
export function touchesPizza(from: Point, to: Point, size: readonly [number, number]): boolean {
  for (let part = 1; part <= 10; part++) {
    const x = from.x + ((to.x - from.x) * part) / 10;
    const y = from.y + ((to.y - from.y) * part) / 10;
    const away = Math.hypot(
      (x - PIZZA_SPOT.x) / ((PIZZA_SIZE[0] + size[0]) / 2),
      (y - PIZZA_SPOT.y) / ((PIZZA_SIZE[1] + size[1]) / 2),
    );
    if (away <= 1) return true;
  }
  return false;
}

/** Platz der n-ten Zutat, gemessen von der Mitte der Pizza. Spätere liegen höher auf dem Haufen. */
export const toppingSpot = (index: number) => ({
  x: ((index * 29) % 49) - 24,
  y: -11 - index * 3,
});

export function createTopping(scene: Scene, kind: Ingredient, index: number): GameObjects.Image {
  const { x, y } = toppingSpot(index);
  return pic(scene, kind, x, y).setScale(TOPPING_SIZE / 48 / R);
}

export interface PizzaView {
  root: GameObjects.Container;
  dough: GameObjects.Image;
  toppings: GameObjects.Image[];
}

/** Eine belegte Pizza an der Stelle, an der sie eben noch auf der Arbeitsfläche lag. */
export function createPizza(scene: Scene, kinds: readonly Ingredient[]): PizzaView {
  const dough = pic(scene, 'pizza-raw', 0, 0);
  const toppings = kinds.map((kind, i) => createTopping(scene, kind, i));
  const root = scene.add
    .container(PIZZA_SPOT.x, PIZZA_SPOT.y, [dough, ...toppings])
    .setDepth(6);
  return { root, dough, toppings };
}
