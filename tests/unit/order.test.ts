import { describe, expect, test } from 'vitest';
import { createOrder, reviewPizza, slipEntries } from '../../src/core/order';
import { seeded, TWO_TOMATOES_ONE_CHEESE as ORDER } from './helpers';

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
  expect(new Set(orders.flatMap((order) => order.items.map((item) => item.kind))).size).toBe(4);
});

test.each([0, 0.999_999])('Zufallswert %d ergibt eine gültige Bestellung', (value) => {
  const { items, stage } = createOrder(() => value);
  expect(items.every((item) => item.kind && item.count > 0)).toBe(true);
  expect(stage).toBeDefined();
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

describe('Pizza mit der Bestellung vergleichen', () => {
  test('alles richtig ist perfekt, egal in welcher Reihenfolge', () => {
    expect(reviewPizza(ORDER, ['tomato', 'cheese', 'tomato'], 'classic')).toEqual({
      mistakes: [],
      stageHit: true,
      perfect: true,
    });
  });

  test('fehlt, zu viel und falsch', () => {
    const review = reviewPizza(ORDER, ['cheese', 'tomato', 'bacon', 'cheese'], 'classic');
    expect(review.mistakes).toEqual([
      { type: 'missing', kind: 'tomato', count: 1 },
      { type: 'extra', kind: 'cheese', count: 1 },
      { type: 'wrong', kind: 'bacon', count: 1 },
    ]);
    expect(review.perfect).toBe(false);
  });

  test('andere Backstufe', () => {
    expect(reviewPizza(ORDER, ['tomato', 'cheese', 'tomato'], 'crisp')).toEqual({
      mistakes: [],
      stageHit: false,
      perfect: false,
    });
  });
});
