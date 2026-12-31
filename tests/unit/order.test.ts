import { describe, expect, test } from 'vitest';
import { GARNISHES, INGREDIENTS, type Garnish } from '../../src/core/ingredients';
import {
  createChoice,
  createExtras,
  createOrder,
  garnishEntries,
  reviewPizza,
  slipEntries,
  type FinishedPizza,
  type Order,
} from '../../src/core/order';
import { ENDLESS } from '../../src/core/plan';
import { orderOf, seeded, TWO_TOMATOES_ONE_CHEESE as ORDER } from './helpers';

test('100 Kunden bestellen zwei oder drei verschiedene Zutaten, je 1 oder 2 Stück', () => {
  const random = seeded();
  const orders = Array.from({ length: 100 }, () => createOrder(random, ENDLESS));
  for (const { items } of orders) {
    expect([2, 3]).toContain(items.length);
    expect(new Set(items.map((item) => item.kind)).size).toBe(items.length);
    for (const { count } of items) expect([1, 2]).toContain(count);
  }
  expect(new Set(orders.map((order) => order.stage)).size).toBe(3);
  expect(new Set(orders.map((order) => order.items.length)).size).toBe(2);
  expect(new Set(orders.map((order) => order.pieces))).toEqual(new Set([4, 6, 8]));
  const kinds = orders.map(({ items }) => items.map(({ kind }) => kind));
  expect(new Set(kinds.flat())).toEqual(new Set(INGREDIENTS));
});

test('etwa 3 von 10 Kunden wünschen kein Extra, 4 eines und 3 zwei verschiedene', () => {
  const random = seeded();
  const all = Array.from({ length: 1000 }, () => createOrder(random, ENDLESS).garnishes);
  const share = (count: number) => all.filter(({ length }) => length === count).length / all.length;
  expect(share(0)).toBeCloseTo(0.3, 1);
  expect(share(1)).toBeCloseTo(0.4, 1);
  expect(share(2)).toBeCloseTo(0.3, 1);
  for (const garnishes of all) expect(new Set(garnishes).size).toBe(garnishes.length);
  // Alle sieben kommen etwa gleich oft vor, auch schon bei 100 Kunden.
  expect(new Set(all.slice(0, 100).flat())).toEqual(new Set(GARNISHES));
  for (const kind of GARNISHES) {
    expect(all.filter((garnishes) => garnishes.includes(kind)).length).toBeGreaterThan(100);
  }
});

test('etwa 8 von 10 Bestellungen enthalten genau einen der beiden Käse, beide gleich oft', () => {
  const random = seeded();
  const orders = Array.from({ length: 1000 }, () =>
    createOrder(random, ENDLESS).items.map(({ kind }) => kind),
  );
  const [grated, mozzarella] = ['cheese', 'mozzarella'].map((cheese) =>
    orders.filter((kinds) => (kinds as string[]).includes(cheese)),
  ) as [string[][], string[][]];
  expect(grated.some((kinds) => kinds.includes('mozzarella'))).toBe(false);
  expect(grated.length + mozzarella.length).toBeGreaterThan(760);
  expect(grated.length + mozzarella.length).toBeLessThan(840);
  expect(Math.abs(grated.length - mozzarella.length)).toBeLessThan(80);
});

test.each([0, 0.999_999])('Zufallswert %d ergibt eine gültige Bestellung', (value) => {
  const { items, stage, pieces } = createOrder(() => value, ENDLESS);
  expect(items.every((item) => item.kind && item.count > 0)).toBe(true);
  expect(stage).toBeDefined();
  expect(pieces).toBeDefined();
});

describe('Was zur Wahl steht', () => {
  const order = orderOf(['cheese', 1], ['salami', 2], ['pepper', 1]);

  test('alles Bestellte und eine falsche Zutat, zusammen vier verschiedene', () => {
    const random = seeded();
    const wrong = new Set<string>();
    for (let i = 0; i < 100; i++) {
      const choice = createChoice(order, random, ENDLESS);
      expect(new Set(choice).size).toBe(4);
      expect(choice).toEqual(expect.arrayContaining(['cheese', 'salami', 'pepper']));
      for (const kind of choice) wrong.add(kind);
    }
    // Jede andere Zutat kommt mal dazu.
    expect(wrong).toEqual(new Set(INGREDIENTS));
  });

  test('bei zwei bestellten Zutaten sind es zwei falsche', () => {
    expect(new Set(createChoice(ORDER, seeded(), ENDLESS)).size).toBe(4);
  });

  test('100 Mal gemischt stand der Käse auf jedem Platz', () => {
    const random = seeded();
    const places = Array.from({ length: 100 }, () =>
      createChoice(order, random, ENDLESS).indexOf('cheese'),
    );
    expect(new Set(places)).toEqual(new Set([0, 1, 2, 3]));
  });
});

test('der Zettel zählt bestellte Zutaten und hängt falsche an', () => {
  expect(slipEntries(ORDER, [])).toEqual([
    { kind: 'tomato', have: 0, want: 2 },
    { kind: 'cheese', have: 0, want: 1 },
  ]);
  expect(slipEntries(ORDER, ['bacon', 'cheese', 'cheese', 'tomato', 'bacon'])).toEqual([
    { kind: 'tomato', have: 1, want: 2 },
    { kind: 'cheese', have: 2, want: 1 },
    { kind: 'bacon', have: 2, want: 0 },
  ]);
});

test('der Zettel an der Station Anrichten zeigt das bestellte und jedes falsche Extra', () => {
  expect(garnishEntries(ORDER, [])).toEqual([]);
  const order: Order = { ...ORDER, garnishes: ['basil', 'chili-oil'] };
  expect(garnishEntries(order, [])).toEqual([
    { kind: 'basil', have: 0, want: 1 },
    { kind: 'chili-oil', have: 0, want: 1 },
  ]);
  expect(garnishEntries(order, ['rocket', 'basil'])).toEqual([
    { kind: 'basil', have: 1, want: 1 },
    { kind: 'chili-oil', have: 0, want: 1 },
    { kind: 'rocket', have: 1, want: 0 },
  ]);
});

describe('Drei Extras stehen bereit', () => {
  const extrasFor = (garnishes: readonly Garnish[]) => {
    const random = seeded();
    return Array.from({ length: 300 }, () =>
      createExtras({ ...ORDER, garnishes }, random, ENDLESS),
    );
  };

  test.each([[[]], [['basil']], [['rocket', 'garlic-oil']]] as const)(
    'alles Bestellte ist dabei, der Rest ist falsch: %j',
    (garnishes) => {
      const all = extrasFor(garnishes);
      for (const extras of all) {
        expect(new Set(extras).size).toBe(3);
        expect(extras).toEqual(expect.arrayContaining([...garnishes]));
      }
      expect(new Set(all.flat())).toEqual(new Set(GARNISHES));
    },
  );

  test('das Bestellte steht nicht immer am selben Platz', () => {
    const places = extrasFor(['basil']).map((extras) => extras.indexOf('basil'));
    for (const place of [0, 1, 2]) {
      expect(places.filter((other) => other === place).length).toBeGreaterThan(70);
    }
  });
});

describe('Pizza mit der Bestellung vergleichen', () => {
  const PIZZA: FinishedPizza = {
    toppings: ['tomato', 'cheese', 'tomato'],
    stage: 'classic',
    pieces: 4,
    garnishes: [],
  };
  const PERFECT = { mistakes: [], garnishMistakes: [], stageHit: true, piecesHit: true };

  test('alles richtig, egal in welcher Reihenfolge', () => {
    expect(reviewPizza(ORDER, PIZZA)).toEqual(PERFECT);
  });

  test('fehlt, zu viel und falsch', () => {
    const toppings = ['cheese', 'tomato', 'bacon', 'cheese'] as const;
    expect(reviewPizza(ORDER, { ...PIZZA, toppings }).mistakes).toEqual([
      { type: 'missing', kind: 'tomato', count: 1 },
      { type: 'extra', kind: 'cheese', count: 1 },
      { type: 'wrong', kind: 'bacon', count: 1 },
    ]);
  });

  test('andere Backstufe', () => {
    expect(reviewPizza(ORDER, { ...PIZZA, stage: 'crisp' })).toEqual({
      ...PERFECT,
      stageHit: false,
    });
  });

  test('nicht oder nicht fertig geschnitten', () => {
    for (const pieces of [1, 2]) {
      const review = reviewPizza(ORDER, { ...PIZZA, pieces });
      expect(review).toEqual({ ...PERFECT, piecesHit: false });
    }
  });

  test('Extra vergessen, vertauscht oder gar nicht bestellt', () => {
    const order: Order = { ...ORDER, garnishes: ['basil'] };
    const missing = { type: 'missing', kind: 'basil', count: 1 };
    const wrong = { type: 'wrong', kind: 'rocket', count: 1 };
    const rocket = { ...PIZZA, garnishes: ['rocket'] } as const;
    expect(reviewPizza(order, PIZZA).garnishMistakes).toEqual([missing]);
    expect(reviewPizza(order, rocket).garnishMistakes).toEqual([missing, wrong]);
    expect(reviewPizza(ORDER, rocket).garnishMistakes).toEqual([wrong]);
  });
});
