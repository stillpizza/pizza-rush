import { describe, expect, test } from 'vitest';
import { createOrder, reviewPizza, slipEntries, type Order } from '../../src/core/order';
import { OVERLOAD_MS, Round } from '../../src/core/round';
import { giveBase } from './helpers';

const ORDER: Order = {
  items: [
    { kind: 'tomato', count: 2 },
    { kind: 'cheese', count: 1 },
  ],
  stage: 'done',
};

test('100 Kunden bestellen zwei oder drei verschiedene Zutaten, je 1 oder 2 Stück', () => {
  // Fester Zufall, damit der Test immer gleich ausgeht.
  let seed = 1;
  const random = () => (seed = (seed * 16_807) % 2_147_483_647) / 2_147_483_647;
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
    expect(reviewPizza(ORDER, ['tomato', 'cheese', 'tomato'], 'done')).toEqual({
      mistakes: [],
      stageHit: true,
      perfect: true,
    });
  });

  test('fehlt, zu viel und falsch', () => {
    const review = reviewPizza(ORDER, ['cheese', 'tomato', 'bacon', 'cheese'], 'done');
    expect(review.mistakes).toEqual([
      { type: 'missing', kind: 'tomato', count: 1 },
      { type: 'extra', kind: 'cheese', count: 1 },
      { type: 'wrong', kind: 'bacon', count: 1 },
    ]);
    expect(review.perfect).toBe(false);
  });

  test('andere Backstufe', () => {
    expect(reviewPizza(ORDER, ['tomato', 'cheese', 'tomato'], 'browned')).toEqual({
      mistakes: [],
      stageHit: false,
      perfect: false,
    });
  });
});

describe('Bestellung und Pizza gehören zusammen', () => {
  const bakeNext = (round: Round) => {
    if (!round.hasBase) giveBase(round);
    round.toppings = round.order.items.flatMap((item) => Array(item.count).fill(item.kind));
    round.moveTo(3);
    return round.release();
  };

  test('beim Einschieben geht sie mit, und der nächste Kunde bestellt', () => {
    const round = new Round(Math.random);
    const first = round.order;
    const pizza = bakeNext(round)!;
    expect(pizza.order).toBe(first);
    expect(round.order).not.toBe(first);
    expect(round.toppings).toEqual([]);
  });

  test('die zweite von drei Pizzen wird mit ihrer eigenen Bestellung verglichen', () => {
    const round = new Round(Math.random);
    const pizzas = [bakeNext(round)!, bakeNext(round)!, bakeNext(round)!];
    const orders = pizzas.map((pizza) => pizza.order);
    for (const pizza of pizzas) {
      pizza.bakedMs = { half: 4000, done: 8000, browned: 12_000 }[pizza.order.stage];
    }
    expect(round.oven.takeOut(pizzas[1]!.id)).toMatchObject({
      sold: true,
      review: { perfect: true },
    });
    expect(round.oven.pizzas.map((pizza) => pizza.order)).toEqual([orders[0], orders[2]]);
  });

  test('bei vollem Ofen und leerem Boden bleibt sie auf dem Zettel', () => {
    const round = giveBase(new Round(Math.random));
    const first = round.order;
    round.moveTo(3);
    round.release();
    expect(round.order).toBe(first);
    for (let i = 0; i < 3; i++) bakeNext(round);
    const fourth = round.order;
    expect(bakeNext(round)).toBeNull();
    expect(round.order).toBe(fourth);
  });

  test('nach dem Überladen wartet derselbe Kunde', () => {
    const round = giveBase(new Round(() => 0.5));
    const { order } = round;
    while (!round.overloaded) round.advance(10);
    for (let time = 0; time <= OVERLOAD_MS; time += 10) round.advance(10);
    expect(round.overloaded).toBe(false);
    expect(round.toppings).toEqual([]);
    expect(round.order).toBe(order);
  });

  test('roh bleibt gescheitert, auch wenn alle Zutaten stimmen', () => {
    const round = new Round(Math.random);
    const pizza = bakeNext(round)!;
    expect(round.oven.takeOut(pizza.id)).toMatchObject({
      sold: false,
      review: { mistakes: [], stageHit: false, perfect: false },
    });
  });
});
