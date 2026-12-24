import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../core/flight';
import type { Ingredient } from '../core/ingredients';
import { ICONS, PIZZA_SIZE, RAW_DOUGH, RAW_SAUCE, SAUCE_SIZE } from './look';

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

export function createTopping(scene: Scene, kind: Ingredient, index: number): GameObjects.Text {
  const { x, y } = toppingSpot(index);
  return scene.add
    .text(x, y, ICONS[kind], { fontSize: `${TOPPING_SIZE}px`, resolution: 3 })
    .setOrigin(0.5);
}

export interface PizzaView {
  root: GameObjects.Container;
  dough: GameObjects.Ellipse;
  sauce: GameObjects.Ellipse;
  toppings: GameObjects.Text[];
}

/** Eine belegte Pizza an der Stelle, an der sie eben noch auf der Arbeitsfläche lag. */
export function createPizza(scene: Scene, kinds: readonly Ingredient[]): PizzaView {
  const dough = scene.add.ellipse(0, 0, ...PIZZA_SIZE, RAW_DOUGH);
  const sauce = scene.add.ellipse(0, -2, ...SAUCE_SIZE, RAW_SAUCE);
  const toppings = kinds.map((kind, i) => createTopping(scene, kind, i));
  const root = scene.add
    .container(PIZZA_SPOT.x, PIZZA_SPOT.y, [dough, sauce, ...toppings])
    .setDepth(6);
  return { root, dough, sauce, toppings };
}
