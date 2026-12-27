import { describe, expect, test } from 'vitest';
import { signalOf, STAGE_MS, stageOf, type Signal, type Stage } from '../../src/core/oven';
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

describe('Meldungen des Ofens', () => {
  test.each<[Stage & ('light' | 'classic' | 'crisp'), [number, Signal | null, TakeOutResult][]]>([
    [
      'light',
      [
        [5999, null, 'raw'],
        [6000, 'go', 'hit'],
        [11_999, 'go', 'hit'],
        [12_000, 'late', 'late'],
        [23_999, 'late', 'late'],
        [24_000, null, 'burnt'],
      ],
    ],
    [
      'classic',
      [
        [11_999, null, 'early'],
        [12_000, 'go', 'hit'],
        [17_999, 'go', 'hit'],
        [18_000, 'late', 'late'],
        [23_999, 'late', 'late'],
        [24_000, null, 'burnt'],
      ],
    ],
    [
      // Nach „kross“ kommt sofort „verbrannt“, deshalb warnt der Ofen hier vorher.
      'crisp',
      [
        [17_999, null, 'early'],
        [18_000, 'go', 'hit'],
        [20_999, 'go', 'hit'],
        [21_000, 'late', 'hit'],
        [23_999, 'late', 'hit'],
        [24_000, null, 'burnt'],
      ],
    ],
  ])('bei Wunsch „%s“', (stage, steps) => {
    for (const [ms, signal, result] of steps) {
      const round = new Round(seeded());
      hang(round, { ...TWO_TOMATOES_ONE_CHEESE, stage });
      const pizza = bakeNext(round)!;
      round.oven.advance(ms);
      expect(signalOf(pizza), `${ms} ms`).toBe(signal);
      expect(round.oven.signal, `${ms} ms`).toBe(signal);
      expect(round.takeOut(pizza.id), `${ms} ms`).toBe(result);
    }
  });

  test('der Alarm für eine Pizza geht vor, bis sie herausgeholt ist', () => {
    const round = new Round(seeded());
    hang(round);
    hang(round);
    const first = bakeNext(round)!;
    run(round, STAGE_MS);
    bakeNext(round);
    expect(round.oven.signal).toBeNull();
    run(round, 2 * STAGE_MS + 100);
    expect(round.oven.pizzas.map(signalOf)).toEqual(['late', 'go']);
    expect(round.oven.signal).toBe('late');
    round.takeOut(first.id);
    expect(round.oven.signal).toBe('go');
  });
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
