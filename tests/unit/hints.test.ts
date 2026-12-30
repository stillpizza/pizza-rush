import { describe, expect, test } from 'vitest';
import { FIELD, positionOf } from '../../src/core/flight';
import { forgottenOn, HINTS, hintInSight, type Hint } from '../../src/core/hints';
import type { Garnish } from '../../src/core/ingredients';
import { Round } from '../../src/core/round';
import { DAYS } from '../../src/core/story';
import { bakeNext, flying, hang, seeded, takeOut, TWO_TOMATOES_ONE_CHEESE } from './helpers';

const [MONDAY, TUESDAY, WEDNESDAY, THURSDAY] = DAYS;
const NONE = new Set<Hint>();
const ALL = new Set(HINTS);

describe('Schimmel', () => {
  const start = () => {
    const round = new Round(seeded(), undefined, TUESDAY);
    round.startCutting();
    return round;
  };

  test('nur, solange er zu sehen ist, und nur beim ersten Mal', () => {
    const round = start();
    round.flying = [flying('tomato')];
    expect(hintInSight(round, TUESDAY, NONE)).toBeNull();
    round.flying = [flying('tomato'), flying('mold')];
    expect(hintInSight(round, TUESDAY, NONE)).toBe('mold');
    expect(hintInSight(round, TUESDAY, ALL)).toBeNull();
  });

  test('sobald ihn ein Wisch treffen könnte', () => {
    const round = start();
    const mold = { ...flying('mold'), speedY: 0.7, age: 0 };
    round.flying = [mold];
    for (; positionOf(mold).y > FIELD.bottom; mold.age += 5) {
      const { x, y } = positionOf(mold);
      expect(round.slice({ x: x - 20, y }, { x: x + 20, y })).toEqual([]);
      expect(hintInSight(round, TUESDAY, NONE)).toBeNull();
    }
    expect(hintInSight(round, TUESDAY, NONE)).toBe('mold');
  });
});

describe('Bräunung', () => {
  const ovenOn = (day: (typeof DAYS)[number]) => {
    const round = new Round(seeded(), undefined, day);
    hang(round);
    bakeNext(round);
    return round;
  };

  test('erst am Ofen und nur mit einer Pizza darin', () => {
    const round = ovenOn(THURSDAY);
    round.goTo('prep');
    expect(hintInSight(round, THURSDAY, NONE)).toBeNull();
    round.goTo('oven');
    expect(hintInSight(round, THURSDAY, NONE)).toBe('baking');
    expect(hintInSight(round, THURSDAY, new Set(['baking'] as const))).toBeNull();

    const empty = new Round(seeded(), undefined, THURSDAY);
    empty.goTo('oven');
    expect(hintInSight(empty, THURSDAY, NONE)).toBeNull();
  });

  test.each([MONDAY, TUESDAY, WEDNESDAY])('am $id wünscht sie noch niemand', (day) => {
    const round = ovenOn(day);
    round.goTo('oven');
    expect(hintInSight(round, day, NONE)).toBeNull();
  });
});

describe('Einpacken', () => {
  const pizzaWith = (garnishes: Garnish[], cuts: number, added: Garnish[]) => {
    const round = new Round(seeded());
    takeOut(round, { order: { ...TWO_TOMATOES_ONE_CHEESE, pieces: 6, garnishes } });
    for (let mark = 0; mark < cuts; mark++) round.board.cut(mark);
    for (const kind of added) round.board.scatter(kind);
    return round.board.current!;
  };

  test.each<[string, Garnish[], number, Garnish[], Hint[], Hint | null]>([
    ['ungeschnitten', [], 0, [], [], 'cutting'],
    ['ungeschnitten, schon erklärt', [], 0, [], ['cutting'], null],
    ['ein Schnitt genügt', [], 1, [], [], null],
    ['Extra fehlt', ['basil'], 3, [], [], 'extras'],
    ['Extra fehlt, schon erklärt', ['basil'], 3, [], ['extras'], null],
    ['falsches Extra', ['basil'], 3, ['rocket'], [], 'extras'],
    ['eins von zwei', ['rocket', 'garlic-oil'], 3, ['rocket'], [], null],
    ['beide fehlen', ['rocket', 'garlic-oil'], 3, [], [], 'extras'],
    ['keins bestellt', [], 3, [], [], null],
    ['alles fehlt, erst das Schneiden', ['basil'], 0, [], [], 'cutting'],
    ['alles fehlt, dann die Extras', ['basil'], 0, [], ['cutting'], 'extras'],
    ['alles fehlt, beides erklärt', ['basil'], 0, [], ['cutting', 'extras'], null],
  ])('%s', (_, wanted, cuts, added, seen, hint) => {
    expect(forgottenOn(pizzaWith(wanted, cuts, added), new Set(seen))).toBe(hint);
  });
});
