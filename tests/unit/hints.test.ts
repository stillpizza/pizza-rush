import { describe, expect, test } from 'vitest';
import { FIELD, ITEM_SIZE, positionOf } from '../../src/core/flight';
import {
  forgottenOn,
  HINTS,
  hintInSight,
  missingOn,
  mistimed,
  surplusOf,
  type Hint,
} from '../../src/core/hints';
import type { Garnish, Ingredient } from '../../src/core/ingredients';
import type { WishStage } from '../../src/core/order';
import { Round } from '../../src/core/round';
import { DAYS } from '../../src/core/story';
import {
  bakeNext,
  fill,
  flying,
  giveDough,
  hang,
  seeded,
  takeOut,
  TWO_TOMATOES_ONE_CHEESE,
} from './helpers';

const [MONDAY, TUESDAY, WEDNESDAY, THURSDAY] = DAYS;
const NONE = new Set<Hint>();
const ALL = new Set(HINTS);
const SLICING = new Set<Hint>(['slicing']);

describe('Schneiden der Zutaten', () => {
  test('beim ersten Öffnen der Seite, vor dem Schimmel', () => {
    const round = new Round(seeded(), undefined, TUESDAY);
    round.goTo('prep');
    expect(hintInSight(round, TUESDAY, NONE)).toBeNull();
    round.startCutting();
    round.flying = [flying('mold')];
    expect(hintInSight(round, TUESDAY, NONE)).toBe('slicing');
    expect(hintInSight(round, TUESDAY, SLICING)).toBe('mold');
  });

  test('bevor eine Zutat zu sehen ist', () => {
    const round = new Round(seeded(), undefined, TUESDAY);
    round.startCutting();
    round.advance(0);
    expect(round.flying.length).toBeGreaterThan(0);
    // Auch ihr oberer Rand ist noch hinter der Leiste.
    for (const item of round.flying)
      expect(positionOf(item).y).toBeGreaterThan(FIELD.bottom + ITEM_SIZE / 2);
  });

  test('am Montag gibt es nichts zu schneiden', () => {
    const round = new Round(seeded(), undefined, MONDAY);
    round.startCutting();
    expect(hintInSight(round, MONDAY, NONE)).toBeNull();
  });
});

describe('Belegen', () => {
  const topped = (...toppings: Ingredient[]) => {
    const round = new Round(seeded(), undefined, MONDAY);
    hang(round);
    giveDough(round);
    round.toppings = toppings;
    return round;
  };

  test.each<[string, Ingredient[], boolean]>([
    ['leer', [], true],
    ['eine Tomate fehlt', ['tomato', 'cheese'], true],
    ['genau richtig', ['tomato', 'cheese', 'tomato'], false],
    ['ein Käse zu viel', ['tomato', 'cheese', 'tomato', 'cheese'], false],
    ['zu viel und zu wenig', ['cheese', 'cheese'], true],
  ])('zu wenig: %s', (_, toppings, missing) => {
    const round = topped(...toppings);
    expect(missingOn(round, NONE)).toBe(missing ? 'missing' : null);
    expect(missingOn(round, ALL)).toBeNull();
  });

  test.each<[string, Ingredient[], Ingredient, boolean]>([
    ['die erste Tomate', [], 'tomato', false],
    ['die zweite Tomate', ['tomato'], 'tomato', false],
    ['der zweite Käse', ['cheese'], 'cheese', true],
    ['nicht bestellt', [], 'mushroom', true],
    ['etwas Richtiges auf eine falsche Pizza', ['mushroom'], 'tomato', false],
    ['auf eine volle Pizza passt ohnehin nichts', Array(8).fill('tomato'), 'cheese', false],
    ['auch nichts zu viel', Array(8).fill('tomato'), 'tomato', false],
  ])('zu viel: %s', (_, toppings, kind, surplus) => {
    const round = topped(...toppings);
    expect(surplusOf(kind, round, NONE)).toBe(surplus ? 'surplus' : null);
    expect(surplusOf(kind, round, ALL)).toBeNull();
    expect(round.toppings).toEqual(toppings);
  });

  test('eine leere Schale erklärt nichts', () => {
    const round = new Round(seeded(), undefined, TUESDAY);
    hang(round);
    giveDough(round);
    fill(round, { mushroom: 0 });
    expect(surplusOf('mushroom', round, NONE)).toBeNull();
    fill(round, { mushroom: 1 });
    expect(surplusOf('mushroom', round, NONE)).toBe('surplus');
  });

  test('ohne Bestellung ist nichts zu viel und nichts zu wenig', () => {
    const round = giveDough(new Round(seeded(), undefined, MONDAY));
    expect(surplusOf('tomato', round, NONE)).toBeNull();
    expect(missingOn(round, NONE)).toBeNull();
  });
});

describe('Schimmel', () => {
  const start = () => {
    const round = new Round(seeded(), undefined, TUESDAY);
    round.startCutting();
    return round;
  };

  test('nur, solange er zu sehen ist, und nur beim ersten Mal', () => {
    const round = start();
    round.flying = [flying('tomato')];
    expect(hintInSight(round, TUESDAY, SLICING)).toBeNull();
    round.flying = [flying('tomato'), flying('mold')];
    expect(hintInSight(round, TUESDAY, SLICING)).toBe('mold');
    expect(hintInSight(round, TUESDAY, ALL)).toBeNull();
  });

  test('sobald ihn ein Wisch treffen könnte', () => {
    const round = start();
    const mold = { ...flying('mold'), speedY: 0.7, age: 0 };
    round.flying = [mold];
    for (; positionOf(mold).y > FIELD.bottom; mold.age += 5) {
      const { x, y } = positionOf(mold);
      expect(round.slice({ x: x - 20, y }, { x: x + 20, y })).toEqual([]);
      expect(hintInSight(round, TUESDAY, SLICING)).toBeNull();
    }
    expect(hintInSight(round, TUESDAY, SLICING)).toBe('mold');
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

describe('Herausholen', () => {
  const baked = (stage: WishStage | null, seconds: number, day = THURSDAY) => {
    const round = new Round(seeded(), undefined, day);
    hang(round, { ...TWO_TOMATOES_ONE_CHEESE, stage });
    bakeNext(round);
    const pizza = round.oven.pizzas[0]!;
    pizza.bakedMs = seconds * 1000;
    return { round, pizza };
  };

  test.each<[WishStage | null, number, 'early' | 'late' | null]>([
    ['classic', 3, null],
    ['classic', 8, 'early'],
    ['classic', 13, null],
    ['classic', 20, 'late'],
    ['classic', 24, null],
    ['crisp', 13, 'early'],
    ['crisp', 22, null],
    ['light', 7, null],
    ['light', 12, 'late'],
    [null, 7, null],
    [null, 20, null],
  ])('Wunsch %s nach %i s: %s', (stage, seconds, hint) => {
    const { pizza } = baked(stage, seconds);
    expect(mistimed(pizza, NONE)).toBe(hint);
    expect(mistimed(pizza, ALL)).toBeNull();
  });

  test('zu früh und zu spät sind zwei Hinweise', () => {
    expect(mistimed(baked('classic', 20).pizza, new Set(['early'] as const))).toBe('late');
    expect(mistimed(baked('classic', 8).pizza, new Set(['late'] as const))).toBe('early');
  });

  test('verbrannt fällt erst am Ofen auf, auch am Montag', () => {
    const { round, pizza } = baked(null, 23.9, MONDAY);
    round.goTo('oven');
    expect(hintInSight(round, MONDAY, NONE)).toBeNull();
    pizza.bakedMs = 24_000;
    expect(hintInSight(round, MONDAY, NONE)).toBe('burnt');
    expect(hintInSight(round, MONDAY, ALL)).toBeNull();
    round.goTo('counter');
    expect(hintInSight(round, MONDAY, NONE)).toBeNull();
  });

  test('verbrannt kommt vor der Bräunung', () => {
    const { round } = baked('classic', 30);
    round.goTo('oven');
    expect(hintInSight(round, THURSDAY, NONE)).toBe('burnt');
    expect(hintInSight(round, THURSDAY, new Set(['burnt'] as const))).toBe('baking');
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
