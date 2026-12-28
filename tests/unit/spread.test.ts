import { describe, expect, test } from 'vitest';
import type { Ingredient } from '../../src/core/ingredients';
import {
  CRUST_RADIUS,
  SAUCE_RADIUS,
  SHAPES,
  spreadCheese,
  spreadGarnishes,
  spreadToppings,
} from '../../src/core/spread';

const away = ({ x, y }: { x: number; y: number }) => Math.hypot(x, y);
const direction = ({ x, y }: { x: number; y: number }) => (Math.atan2(y, x) * 180) / Math.PI;
/** Halbe Länge des größten Stücks. */
const REACH = {
  tomato: 19,
  mushroom: 21,
  bacon: 21,
  salami: 19.5,
  pepper: 23,
  onion: 22,
  broccoli: 22,
} as const;

describe('Eine Portion verteilt sich', () => {
  test('eine Portion Tomate sind drei Scheiben außen und eine weiter innen', () => {
    const [slices] = spreadToppings(['tomato']);
    expect(slices).toHaveLength(4);
    const [first, second, third, center] = slices!;
    for (const slice of [first, second, third]) expect(away(slice!)).toBeGreaterThan(85);
    expect(away(center!)).toBeLessThan(45);
    for (const [a, b] of [
      [first, second],
      [second, third],
      [third, first],
    ]) {
      const between = (direction(b!) - direction(a!) + 360) % 360;
      expect(between).toBeGreaterThan(105);
      expect(between).toBeLessThan(135);
    }
  });

  test('eine zweite Portion verschiebt die erste nicht', () => {
    const [before] = spreadToppings(['tomato']);
    const [first, second] = spreadToppings(['tomato', 'tomato']);
    expect(first).toEqual(before);
    expect(second).toHaveLength(4);
    for (const slice of second!) {
      for (const other of first!) {
        expect(away({ x: slice.x - other.x, y: slice.y - other.y })).toBeGreaterThan(20);
      }
    }
  });

  test('Käse dazwischen ändert nichts an den Plätzen', () => {
    const [tomatoes, , bacon] = spreadToppings(['tomato', 'cheese', 'bacon']);
    expect([tomatoes, bacon]).toEqual(spreadToppings(['tomato', 'bacon']));
    expect(spreadToppings(['cheese'])).toEqual([[]]);
  });

  test.each(Object.keys(REACH) as (keyof typeof REACH)[])(
    'acht Portionen %s bleiben auf der Pizza',
    (kind) => {
      const pieces = spreadToppings(new Array<Ingredient>(8).fill(kind)).flat();
      expect(pieces).toHaveLength(kind === 'bacon' ? 64 : 32);
      for (const piece of pieces) {
        expect(away(piece) + REACH[kind] * piece.size).toBeLessThan(CRUST_RADIUS);
        expect(piece.shape).toBeLessThan(SHAPES);
      }
    },
  );
});

describe('Käse und Extras', () => {
  test('ohne Käse gibt es keine Raspel, jede Portion bringt gleich viele', () => {
    expect(spreadCheese(0)).toEqual([]);
    const [first, second] = spreadCheese(2);
    expect(first).toEqual(spreadCheese(1)[0]);
    expect(second).toHaveLength(first!.length);
    for (const shred of [...first!, ...second!]) expect(away(shred)).toBeLessThan(SAUCE_RADIUS);
  });

  test('zwei Extras liegen auf verschiedenen Plätzen', () => {
    const [basil, rocket] = spreadGarnishes(['basil', 'rocket']);
    expect(basil).toEqual(spreadGarnishes(['basil'])[0]);
    for (const leaf of [...basil!, ...rocket!]) expect(away(leaf)).toBeLessThan(CRUST_RADIUS);
    expect(basil!.some((a) => rocket!.some((b) => a.x === b.x && a.y === b.y))).toBe(false);
  });
});
