import { describe, expect, test } from 'vitest';
import { LOST_MS, Round } from '../../src/core/round';
import { bakeNext, flying, giveDough, rollOut, run, seeded, sliceThrough } from './helpers';

test('beginnt ohne Teig und Pizza im Ofen, und Zutaten fliegen', () => {
  const round = new Round(Math.random);
  expect(round.dough.present).toBe(false);
  expect(round.oven.pizzas).toEqual([]);
  expect(round.toppings).toEqual([]);
  round.advance(10);
  expect(round.flying.length).toBeGreaterThan(0);
});

describe('Zutat slicen', () => {
  test('landet auf dem fertigen Boden, auch mehrere in einem Zug', () => {
    const round = giveDough(new Round(seeded()));
    expect(sliceThrough(round, ['tomato'])).toMatchObject([
      { item: { kind: 'tomato' }, landed: true },
    ]);
    expect(round.toppings).toEqual(['tomato']);
    sliceThrough(round, ['cheese', 'bacon']);
    expect(round.toppings).toEqual(['tomato', 'cheese', 'bacon']);
    expect(round.flying).toEqual([]);
  });

  test('trifft nur, was auf dem Weg liegt', () => {
    const round = giveDough(new Round(seeded()));
    round.flying = [flying('tomato', 100), flying('cheese', 300)];
    const slices = round.slice({ x: 60, y: 312 }, { x: 140, y: 312 });
    expect(slices.map((slice) => slice.item.kind)).toEqual(['tomato']);
    expect(round.flying.map((item) => item.kind)).toEqual(['cheese']);
  });

  test.each([0, 2, 3])('landet nicht auf Teig mit %i Tipps ohne Sauce', (taps) => {
    const round = new Round(seeded());
    round.dough.place();
    rollOut(round.dough, taps);
    expect(sliceThrough(round, ['tomato'])).toMatchObject([{ landed: false }]);
    expect(round.toppings).toEqual([]);
    expect(round.flying).toEqual([]);
  });
});

test('einzeln geschnitten landet nur diese Zutat, und Schimmel verdirbt die Pizza', () => {
  const round = giveDough(new Round(seeded()));
  const [tomato, cheese, mold] = [
    flying('tomato', 100),
    flying('cheese', 110),
    flying('mold', 120),
  ];
  round.flying = [tomato!, cheese!, mold!];
  expect(round.cut([tomato!])).toMatchObject([{ landed: true }]);
  expect(round.toppings).toEqual(['tomato']);
  expect(round.flying).toEqual([cheese, mold]);
  round.cut([mold!]);
  expect(round.lost).toBe('spoiled');
});

describe('Pizza verlieren', () => {
  test('8 Zutaten gehen gut, die 9. nicht', () => {
    const round = giveDough(new Round(seeded()));
    sliceThrough(round, Array(8).fill('cheese'));
    expect(round.toppings).toHaveLength(8);
    expect(round.lost).toBeNull();
    round.flying = [flying('cheese', 100), flying('bacon', 140)];
    round.slice({ x: 0, y: 312 }, { x: 390, y: 312 });
    expect(round.lost).toBe('overloaded');
    expect(round.toppings).toHaveLength(9);
    expect(round.dough.present).toBe(false);
    expect(round.flying).toEqual([]);
  });

  test('Schimmel verdirbt sie sofort', () => {
    const round = giveDough(new Round(seeded()));
    sliceThrough(round, ['tomato']);
    const slices = sliceThrough(round, ['mold', 'cheese']);
    expect(slices).toMatchObject([{ item: { kind: 'mold' }, landed: false }]);
    expect(round.lost).toBe('spoiled');
    expect(round.toppings).toEqual(['tomato']);
    expect(round.dough.present).toBe(false);
  });

  test('ohne fertigen Boden schadet Schimmel nicht', () => {
    const round = new Round(seeded());
    round.dough.place();
    rollOut(round.dough);
    expect(sliceThrough(round, ['mold'])).toHaveLength(1);
    expect(round.lost).toBeNull();
    expect(round.dough.present).toBe(true);
  });

  test('nach 1,5 Sekunden geht es mit derselben Bestellung und leerem Bereich weiter', () => {
    const round = giveDough(new Round(seeded()));
    const { order } = round;
    sliceThrough(round, ['tomato', 'mold']);
    run(round, LOST_MS - 10);
    expect(round.lost).toBe('spoiled');
    expect(round.flying).toEqual([]);
    round.advance(10);
    expect(round.lost).toBeNull();
    expect(round.toppings).toEqual([]);
    expect(round.dough.present).toBe(false);
    expect(round.order).toBe(order);
    round.advance(10);
    expect(round.flying.length).toBeGreaterThan(0);
  });

  test('ein neuer Boden lässt sich schon vorbereiten, aber nicht mit alten Zutaten backen', () => {
    const round = giveDough(new Round(seeded()));
    sliceThrough(round, ['tomato', 'mold']);
    giveDough(round);
    expect(round.shovel()).toBeNull();
    run(round, LOST_MS);
    expect(round.dough.ready).toBe(true);
    expect(round.toppings).toEqual([]);
  });

  test('die Pizza im Ofen backt weiter', () => {
    const round = new Round(seeded());
    const pizza = bakeNext(round)!;
    giveDough(round);
    sliceThrough(round, ['mold']);
    run(round, 1000);
    expect(round.lost).toBe('spoiled');
    expect(pizza.bakedMs).toBeCloseTo(1000, 6);
  });
});

describe('Pizzaschaufel', () => {
  test('bringt die Pizza mit ihren Zutaten in den Ofen, die Zutaten fliegen weiter', () => {
    const round = giveDough(new Round(seeded()));
    round.advance(10);
    const inAir = round.flying.length;
    round.toppings = ['tomato', 'cheese', 'bacon'];
    expect(round.shovel()).toMatchObject({
      slot: 0,
      toppings: ['tomato', 'cheese', 'bacon'],
      bakedMs: 0,
    });
    expect(round.toppings).toEqual([]);
    expect(round.dough.present).toBe(false);
    expect(round.flying).toHaveLength(inAir);
  });

  test('tut nichts ohne Teig oder ohne Zutaten', () => {
    const round = new Round(seeded());
    expect(round.shovel()).toBeNull();
    giveDough(round);
    expect(round.shovel()).toBeNull();
    expect(round.dough.ready).toBe(true);
    expect(round.oven.pizzas).toEqual([]);
  });

  test('bei vollem Ofen bleibt die vierte liegen, bis ein Platz frei wird', () => {
    const round = new Round(seeded());
    const pizzas = [bakeNext(round), bakeNext(round), bakeNext(round)];
    expect(bakeNext(round)).toBeNull();
    expect(round.dough.ready).toBe(true);
    expect(round.toppings).toEqual(['tomato']);
    sliceThrough(round, ['cheese']);
    round.oven.takeOut(pizzas[1]!.id);
    expect(round.shovel()).toMatchObject({ slot: 1, toppings: ['tomato', 'cheese'] });
  });
});
