import { describe, expect, test } from 'vitest';
import { createOrder } from '../../src/core/order';
import { Oven, stageOf, type Stage } from '../../src/core/oven';
import { Round } from '../../src/core/round';
import { bakeNext, run } from './helpers';

test('zwei Pizzen backen unabhängig voneinander', () => {
  const round = new Round(Math.random);
  bakeNext(round);
  run(round, 5000);
  bakeNext(round);
  expect(round.oven.pizzas.map(stageOf)).toEqual(['half', 'raw']);
  expect(round.oven.pizzas.map((pizza) => pizza.slot)).toEqual([0, 1]);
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
    const round = new Round(Math.random);
    const pizza = bakeNext(round)!;
    round.advance(10_000);
    expect(pizza.bakedMs).toBeLessThanOrEqual(50);
  });
});
