import { describe, expect, test } from 'vitest';
import type { Ingredient } from '../../src/core/ingredients';
import {
  CRUST_RADIUS,
  SAUCE_RADIUS,
  SHAPES,
  spreadCheese,
  spreadGarnishes,
  spreadToppings,
  type Piece,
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
  corn: 6.5,
  olive: 9.5,
  eggplant: 20,
  mozzarella: 20,
} as const;
/** So viele Stücke hat eine Portion, alle anderen haben 4. */
const PIECES: Partial<Record<Ingredient, number>> = { bacon: 8, corn: 36, olive: 12 };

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
      expect(pieces).toHaveLength(8 * (PIECES[kind] ?? 4));
      for (const piece of pieces) {
        expect(away(piece) + REACH[kind] * piece.size).toBeLessThan(CRUST_RADIUS);
        expect(piece.shape).toBeLessThan(SHAPES);
      }
    },
  );
});

describe('Mais und Oliven liegen verstreut', () => {
  const apart = (a: Piece, b: Piece) => away({ x: a.x - b.x, y: a.y - b.y });
  const reach = ({ kind, size }: Piece) => REACH[kind as keyof typeof REACH] * size;

  test.each(['corn', 'olive'] as const)(
    'eine Portion %s liegt einzeln in jedem Viertel, innen wie außen',
    (kind) => {
      const pieces = spreadToppings([kind]).flat();
      for (const [i, piece] of pieces.entries()) {
        for (const other of pieces.slice(i + 1)) {
          expect(apart(piece, other)).toBeGreaterThan(reach(piece) + reach(other));
        }
      }
      const quarters = [0, 1, 2, 3].map((quarter) =>
        pieces.filter((piece) => Math.floor((direction(piece) + 180) / 90) % 4 === quarter),
      );
      for (const quarter of quarters) {
        expect(quarter.length).toBeGreaterThanOrEqual(pieces.length / 8);
        expect(quarter.length).toBeLessThanOrEqual((pieces.length * 3) / 8);
      }
      const inside = pieces.filter((piece) => away(piece) < SAUCE_RADIUS / 2).length;
      expect(inside / pieces.length).toBeGreaterThan(0.12);
      expect(inside / pieces.length).toBeLessThan(0.45);
    },
  );

  test.each([
    ['corn', 'corn'],
    ['olive', 'olive'],
    ['corn', 'olive'],
    ['olive', 'corn'],
  ] as const)('nach %s füllt %s die Lücken, und nichts verschiebt sich', (first, second) => {
    const [before] = spreadToppings([first]);
    const [same, added] = spreadToppings([first, second]);
    expect(same).toEqual(before);
    // Kein Stück deckt ein anderes zu.
    for (const piece of added!) {
      for (const other of before!) expect(apart(piece, other)).toBeGreaterThan(8);
    }
  });

  test('sie nehmen den großen Scheiben keinen Platz weg', () => {
    const [, tomatoes] = spreadToppings(['corn', 'tomato']);
    expect(tomatoes).toEqual(spreadToppings(['tomato'])[0]);
  });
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
