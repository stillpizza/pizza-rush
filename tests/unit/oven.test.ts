import { describe, expect, test } from 'vitest';
import { STAGE_MS, stageOf, type Stage } from '../../src/core/oven';
import { Round, type TakeOutResult } from '../../src/core/round';
import { bakeNext, hang, run, seeded, TWO_TOMATOES_ONE_CHEESE } from './helpers';

test('zwei Pizzen backen unabhängig voneinander', () => {
  const round = new Round(seeded());
  hang(round);
  hang(round);
  bakeNext(round);
  run(round, 7000);
  bakeNext(round);
  expect(round.oven.pizzas.map(stageOf)).toEqual(['light', 'raw']);
  expect(round.oven.pizzas.map((pizza) => pizza.slot)).toEqual([0, 1]);
});

test('eine Pizza backt auf jeder Station gleich schnell', () => {
  const round = new Round(seeded());
  hang(round);
  const pizza = bakeNext(round)!;
  for (const station of ['counter', 'prep', 'oven'] as const) {
    round.station = station;
    run(round, STAGE_MS);
  }
  expect(pizza.bakedMs).toBeCloseTo(3 * STAGE_MS, 3);
});

describe('Backstufen', () => {
  test.each<[number, Stage, TakeOutResult]>([
    [0, 'raw', 'raw'],
    [5999, 'raw', 'raw'],
    [6000, 'light', 'early'],
    [11_999, 'light', 'early'],
    [12_000, 'classic', 'hit'],
    [17_999, 'classic', 'hit'],
    [18_000, 'crisp', 'late'],
    [23_999, 'crisp', 'late'],
    [24_000, 'burnt', 'burnt'],
    [60_000, 'burnt', 'burnt'],
  ])('nach %i ms: %s, gewünscht war klassisch: %s', (ms, stage, result) => {
    const round = new Round(seeded());
    const ticket = hang(round);
    const pizza = bakeNext(round)!;
    round.oven.advance(ms);
    expect(stageOf(pizza)).toBe(stage);
    expect(round.oven.pizzas).toHaveLength(1);
    expect(round.takeOut(pizza.id)).toBe(result);
    expect(round.oven.pizzas).toHaveLength(result === 'raw' ? 1 : 0);
    const sellable = ['early', 'hit', 'late'].includes(result);
    expect(round.board.pizzas.map(({ ticket }) => ticket)).toEqual(sellable ? [ticket] : []);
    if (result !== 'raw') expect(round.takeOut(pizza.id)).toBeNull();
  });

  test('zart und kross lassen sich genauso treffen', () => {
    for (const [stage, ms] of [
      ['light', 6000],
      ['crisp', 18_000],
    ] as const) {
      const round = new Round(seeded());
      hang(round, { ...TWO_TOMATOES_ONE_CHEESE, stage });
      const pizza = bakeNext(round)!;
      round.oven.advance(ms);
      expect(round.takeOut(pizza.id)).toBe('hit');
    }
  });

  test('10 Sekunden Unterbrechung backen nicht weiter', () => {
    const round = new Round(seeded());
    hang(round);
    const pizza = bakeNext(round)!;
    round.advance(10_000);
    expect(pizza.bakedMs).toBeLessThanOrEqual(50);
  });
});
