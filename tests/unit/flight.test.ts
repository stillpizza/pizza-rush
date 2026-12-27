import { describe, expect, test } from 'vitest';
import {
  FIELD,
  isHit,
  ITEM_SIZE,
  itemAt,
  MOLD_GAP,
  positionOf,
  Thrower,
  THROW_MS,
  type Flying,
} from '../../src/core/flight';
import { INGREDIENTS } from '../../src/core/ingredients';
import { Round } from '../../src/core/round';
import { flying, seeded } from './helpers';

/** So viele Würfe, wie für diese Zahl an Zutaten nötig sind. */
function throwMany(count: number, random = seeded()): Flying[][] {
  const thrower = new Thrower(random);
  const throws: Flying[][] = [];
  while (throws.flat().length < count) {
    const items = thrower.advance(10);
    if (items.length) throws.push(items);
  }
  return throws;
}

/** Zutaten fliegen nur, solange der Spieler zubereitet. */
function preparing(): Round {
  const round = new Round(seeded());
  round.station = 'prep';
  return round;
}

const at = (item: Flying, age: number) => positionOf({ ...item, age });

describe('Zutaten fliegen in Bögen', () => {
  test('100 Zutaten bleiben zwischen den Rändern, den Zetteln und der Arbeitsfläche', () => {
    for (const item of throwMany(100).flat()) {
      expect(item.duration).toBeGreaterThanOrEqual(2000);
      expect(item.duration).toBeLessThanOrEqual(3001);
      const peak = at(item, item.duration / 2).y;
      expect(peak).toBeGreaterThan(FIELD.top + ITEM_SIZE / 2);
      expect(peak).toBeLessThan(FIELD.bottom - ITEM_SIZE / 2);
      for (const age of [0, item.duration]) {
        const { x, y } = at(item, age);
        expect(x).toBeGreaterThanOrEqual(ITEM_SIZE / 2);
        expect(x).toBeLessThanOrEqual(393 - ITEM_SIZE / 2);
        expect(y).toBeGreaterThan(FIELD.bottom + ITEM_SIZE / 2);
      }
    }
  });

  test('nutzen alle drei Drittel und fliegen unterschiedlich hoch', () => {
    const peaks = throwMany(100)
      .flat()
      .map((item) => at(item, item.duration / 2));
    expect(new Set(peaks.map(({ x }) => Math.floor(x / 131)))).toEqual(new Set([0, 1, 2]));
    const height = FIELD.bottom - FIELD.top;
    expect(peaks.some(({ y }) => y > FIELD.top + height / 2)).toBe(true);
    expect(peaks.some(({ y }) => y < FIELD.top + height / 4)).toBe(true);
  });

  test('zwei oder drei je Wurf, und jede bleibt in ihrem Drittel', () => {
    const throws = throwMany(100);
    expect(new Set(throws.map((items) => items.length))).toEqual(new Set([2, 3]));
    for (const items of throws) {
      for (let age = 0; age < 2000; age += 100) {
        const xs = items.map((item) => at(item, age).x).sort((a, b) => a - b);
        for (let i = 1; i < xs.length; i++) expect(xs[i]! - xs[i - 1]!).toBeGreaterThan(ITEM_SIZE);
      }
    }
  });

  test('der nächste Wurf kommt nach 1 bis 1,3 Sekunden', () => {
    const thrower = new Thrower(seeded());
    let last = 0;
    for (let time = 10; time < 60_000; time += 10) {
      if (!thrower.advance(10).length) continue;
      if (last) {
        expect(time - last).toBeGreaterThanOrEqual(THROW_MS.min - 10);
        expect(time - last).toBeLessThanOrEqual(THROW_MS.max + 10);
      }
      last = time;
    }
    expect(last).toBeGreaterThan(50_000);
  });

  test('alle vier Zutaten kommen vor', () => {
    const kinds = new Set(throwMany(100).flatMap((items) => items.map((item) => item.kind)));
    expect(kinds).toEqual(new Set([...INGREDIENTS, 'mold']));
  });

  test.each([60, 120])('fliegen bei %i Hz gleich weit', (hertz) => {
    const round = preparing();
    for (let i = 0; i < hertz; i++) round.advance(1000 / hertz);
    expect(round.flying[0]!.age).toBeCloseTo(1000, 6);
  });

  test('verschwinden nach ihrem Flug', () => {
    const round = preparing();
    round.advance(10);
    const { id, duration } = round.flying[0]!;
    for (let time = 0; time < duration; time += 10) round.advance(10);
    expect(round.flying.some((item) => item.id === id)).toBe(false);
  });

  test('10 Sekunden Unterbrechung spulen das Spiel nicht vor', () => {
    const round = preparing();
    round.advance(10);
    const before = round.flying[0]!.age;
    round.advance(10_000);
    expect(round.flying[0]!.age - before).toBeLessThanOrEqual(50);
  });

  test('warten auf den anderen Stationen dort, wo sie sind', () => {
    const round = preparing();
    for (let i = 0; i < 100; i++) round.advance(10);
    const before = structuredClone(round.flying);
    expect(before.length).toBeGreaterThan(0);
    round.station = 'counter';
    for (let i = 0; i < 500; i++) round.advance(10);
    expect(round.flying).toEqual(before);
    round.station = 'prep';
    round.advance(10);
    expect(round.flying[0]!.age).toBeCloseTo(before[0]!.age + 10, 6);
  });
});

test('zwischen zwei Mal Schimmel fliegen immer 13 bis 20 Zutaten', () => {
  const gaps: number[] = [];
  let gap = 0;
  for (const { kind } of throwMany(500).flat()) {
    if (kind !== 'mold') gap++;
    else {
      gaps.push(gap);
      gap = 0;
    }
  }
  expect(gaps.length).toBeGreaterThan(15);
  expect(Math.min(...gaps)).toBe(MOLD_GAP.min);
  expect(Math.max(...gaps)).toBe(MOLD_GAP.max);
});

describe('Tipp auf eine Zutat', () => {
  const left = flying('tomato', 100);
  const right = flying('cheese', 160);
  const { y } = positionOf(left);

  test('trifft die nächste in Reichweite', () => {
    expect(itemAt([left, right], { x: 125, y })).toBe(left);
    expect(itemAt([left, right], { x: 135, y })).toBe(right);
    expect(itemAt([left, right], { x: 100, y: y + 60 })).toBeNull();
  });

  test('nicht hinter der Arbeitsfläche', () => {
    const hidden = { ...left, age: 0 };
    expect(itemAt([hidden], positionOf(hidden))).toBeNull();
  });
});

describe('Treffer', () => {
  const item = flying('tomato', 100);
  const { y } = positionOf(item);

  test('auch wenn der Finger darüber hinwegspringt', () => {
    expect(isHit(item, { x: 0, y }, { x: 390, y: y + 20 })).toBe(true);
  });

  test.each([
    ['daneben', { x: 0, y: y + 40 }, { x: 390, y: y + 40 }],
    ['vorher angehalten', { x: 0, y }, { x: 60, y }],
    ['ohne Bewegung', { x: 100, y }, { x: 100, y }],
  ])('nicht: %s', (_name, from, to) => {
    expect(isHit(item, from, to)).toBe(false);
  });

  test('nicht hinter der Arbeitsfläche', () => {
    const hidden = { ...item, age: 0 };
    const { x, y: hiddenY } = positionOf(hidden);
    expect(isHit(hidden, { x: x - 50, y: hiddenY }, { x: x + 50, y: hiddenY })).toBe(false);
  });
});
