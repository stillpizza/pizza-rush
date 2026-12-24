import { describe, expect, test } from 'vitest';
import { createOrder } from '../../src/core/order';
import { Oven, stageOf, type Stage } from '../../src/core/oven';
import { FALL_MS, Round } from '../../src/core/round';
import { giveBase } from './helpers';

/** Alle Zutaten fallen in der angegebenen Spalte. */
const inColumn = (column: number) => giveBase(new Round(() => (column + 0.5) / 3));

function run(round: Round, ms: number): void {
  for (let time = 0; time < ms; time += 10) round.advance(10);
}

/** Runde mit so vielen Zutaten auf der Pizza. */
function withToppings(count: number): Round {
  const round = inColumn(1);
  run(round, FALL_MS + (count - 1) * 600 + 20);
  expect(round.toppings).toHaveLength(count);
  return round;
}

/** Schiebt eine Pizza mit einer Zutat in den Ofen, ohne dass Zeit vergeht. */
function bakeNext(round: Round) {
  if (!round.hasBase) giveBase(round);
  round.toppings = ['tomato'];
  round.moveTo(3);
  return round.release();
}

describe('In den Ofen schieben', () => {
  test('beim Loslassen: Zutaten bleiben drauf, die Spalten sind leer', () => {
    const round = withToppings(3);
    const toppings = [...round.toppings];
    const falling = round.falling.length;
    round.moveTo(3);
    expect(round.oven.pizzas).toHaveLength(0);
    round.release();
    expect(round.oven.pizzas).toMatchObject([{ toppings, bakedMs: 0 }]);
    expect(round.toppings).toEqual([]);
    expect(round.hasBase).toBe(false);
    expect(round.falling).toHaveLength(falling);
    round.advance(10);
    expect(round.falling[0]!.age).toBeGreaterThan(10);
  });

  test('mit der Pfeiltaste', () => {
    const round = withToppings(1);
    expect(round.step(1)).toBeNull();
    expect(round.step(1)).not.toBeNull();
    expect(round.oven.pizzas).toHaveLength(1);
    expect(round.hasBase).toBe(false);
  });

  test('nicht, solange sie nur darüber gezogen wird', () => {
    const round = withToppings(1);
    round.moveTo(3);
    run(round, 500);
    round.moveTo(1);
    round.release();
    expect(round.oven.pizzas).toHaveLength(0);
    expect(round.toppings).toHaveLength(1);
  });

  test('ein leerer Boden rutscht zurück', () => {
    const round = inColumn(0);
    round.moveTo(2.6);
    expect(round.release()).toBeNull();
    expect(round.base).toBe(2);
    expect(round.oven.pizzas).toHaveLength(0);
  });

  test('eine überladene Pizza kommt nicht hinein', () => {
    const round = withToppings(8);
    run(round, 600);
    expect(round.overloaded).toBe(true);
    round.moveTo(3);
    expect(round.release()).toBeNull();
    expect(round.oven.pizzas).toHaveLength(0);
  });
});

describe('Mehrere Pizzen', () => {
  test('backen unabhängig voneinander', () => {
    const round = inColumn(0);
    bakeNext(round);
    run(round, 5000);
    bakeNext(round);
    expect(round.oven.pizzas.map(stageOf)).toEqual(['half', 'raw']);
    expect(round.oven.pizzas.map((pizza) => pizza.slot)).toEqual([0, 1]);
  });

  test('die vierte rutscht mit ihren Zutaten zurück, bis ein Platz frei wird', () => {
    const round = inColumn(0);
    const pizzas = [bakeNext(round), bakeNext(round), bakeNext(round)];
    expect(bakeNext(round)).toBeNull();
    expect(round.base).toBe(2);
    expect(round.toppings).toEqual(['tomato']);

    round.oven.takeOut(pizzas[1]!.id);
    expect(bakeNext(round)).toMatchObject({ slot: 1 });
  });
});

describe('Backstufen', () => {
  test.each<[number, Stage, boolean]>([
    [0, 'raw', false],
    [3999, 'raw', false],
    [4000, 'half', true],
    [7999, 'half', true],
    [8000, 'done', true],
    [11_999, 'done', true],
    [12_000, 'browned', true],
    [15_999, 'browned', true],
    [16_000, 'burnt', false],
    [60_000, 'burnt', false],
  ])('nach %i ms: %s, verkauft: %s', (ms, stage, sold) => {
    const oven = new Oven();
    const pizza = oven.insert(['cheese'], createOrder(Math.random))!;
    oven.advance(ms);
    expect(stageOf(pizza)).toBe(stage);
    expect(oven.pizzas).toHaveLength(1);
    expect(oven.takeOut(pizza.id)).toMatchObject({ stage, sold });
    expect(oven.pizzas).toHaveLength(0);
    expect(oven.takeOut(pizza.id)).toBeNull();
  });

  test('10 Sekunden Unterbrechung backen nicht weiter', () => {
    const round = inColumn(0);
    const pizza = bakeNext(round)!;
    round.advance(10_000);
    expect(pizza.bakedMs).toBeLessThanOrEqual(50);
  });

  test('backt weiter, während die nächste Pizza überladen ist', () => {
    const round = inColumn(1);
    const pizza = bakeNext(round)!;
    giveBase(round);
    while (!round.overloaded) round.advance(10);
    const before = pizza.bakedMs;
    run(round, 1000);
    expect(round.overloaded).toBe(true);
    expect(pizza.bakedMs - before).toBeCloseTo(1000, 6);
  });
});
