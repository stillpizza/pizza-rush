import { describe, expect, test } from 'vitest';
import { INGREDIENTS } from '../../src/core/ingredients';
import {
  createChoice,
  createOrder,
  garnishEntries,
  reviewPizza,
  slipEntries,
  type FinishedPizza,
} from '../../src/core/order';
import { orderOf, seeded, TWO_TOMATOES_ONE_CHEESE as ORDER } from './helpers';

test('100 Kunden bestellen zwei oder drei verschiedene Zutaten, je 1 oder 2 Stück', () => {
  const random = seeded();
  const orders = Array.from({ length: 100 }, () => createOrder(random));
  for (const { items } of orders) {
    expect([2, 3]).toContain(items.length);
    expect(new Set(items.map((item) => item.kind)).size).toBe(items.length);
    for (const { count } of items) expect([1, 2]).toContain(count);
  }
  expect(new Set(orders.map((order) => order.stage)).size).toBe(3);
  expect(new Set(orders.map((order) => order.items.length)).size).toBe(2);
  expect(new Set(orders.map((order) => order.pieces))).toEqual(new Set([4, 6, 8]));
  const garnishes = orders.flatMap(({ garnish }) => garnish ?? []);
  expect(new Set(garnishes)).toEqual(new Set(['basil', 'rocket', 'parmesan']));
  expect(garnishes.length).toBeGreaterThan(55);
  expect(garnishes.length).toBeLessThan(85);
  const kinds = orders.map(({ items }) => items.map(({ kind }) => kind));
  expect(new Set(kinds.flat())).toEqual(new Set(INGREDIENTS));
});

test('etwa 8 von 10 Bestellungen enthalten genau einen der beiden Käse, beide gleich oft', () => {
  const random = seeded();
  const orders = Array.from({ length: 1000 }, () =>
    createOrder(random).items.map(({ kind }) => kind),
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
  const { items, stage, pieces } = createOrder(() => value);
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
      const choice = createChoice(order, random);
      expect(new Set(choice).size).toBe(4);
      expect(choice).toEqual(expect.arrayContaining(['cheese', 'salami', 'pepper']));
      for (const kind of choice) wrong.add(kind);
    }
    // Jede andere Zutat kommt mal dazu.
    expect(wrong).toEqual(new Set(INGREDIENTS));
  });

  test('bei zwei bestellten Zutaten sind es zwei falsche', () => {
    expect(new Set(createChoice(ORDER, seeded())).size).toBe(4);
  });

  test('100 Mal gemischt stand der Käse auf jedem Platz', () => {
    const random = seeded();
    const places = Array.from({ length: 100 }, () => createChoice(order, random).indexOf('cheese'));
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

test('der Zettel an der Station Fertig zeigt das bestellte und jedes falsche Extra', () => {
  expect(garnishEntries(ORDER, [])).toEqual([]);
  const order = { ...ORDER, garnish: 'basil' } as const;
  expect(garnishEntries(order, [])).toEqual([{ kind: 'basil', have: 0, want: 1 }]);
  expect(garnishEntries(order, ['rocket', 'basil'])).toEqual([
    { kind: 'basil', have: 1, want: 1 },
    { kind: 'rocket', have: 1, want: 0 },
  ]);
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
    const order = { ...ORDER, garnish: 'basil' } as const;
    const missing = { type: 'missing', kind: 'basil', count: 1 };
    const wrong = { type: 'wrong', kind: 'rocket', count: 1 };
    const rocket = { ...PIZZA, garnishes: ['rocket'] } as const;
    expect(reviewPizza(order, PIZZA).garnishMistakes).toEqual([missing]);
    expect(reviewPizza(order, rocket).garnishMistakes).toEqual([missing, wrong]);
    expect(reviewPizza(ORDER, rocket).garnishMistakes).toEqual([wrong]);
  });
});
