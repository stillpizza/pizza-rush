import { describe, expect, test } from 'vitest';
import {
  FIELD,
  isHit,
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

const at = (item: Flying, age: number) => positionOf({ ...item, age });

describe('Zutaten fliegen in Bögen', () => {
  test('100 Zutaten bleiben zwischen den Rändern, dem Zettel und dem Ofen', () => {
    for (const item of throwMany(100).flat()) {
      expect(item.duration).toBeGreaterThanOrEqual(2400);
      expect(item.duration).toBeLessThanOrEqual(3001);
      const peak = at(item, item.duration / 2).y;
      expect(peak).toBeGreaterThan(FIELD.top + 40);
      expect(peak).toBeLessThan(FIELD.bottom - 100);
      for (const age of [0, item.duration]) {
        const { x, y } = at(item, age);
        expect(x).toBeGreaterThanOrEqual(50);
        expect(x).toBeLessThanOrEqual(340);
        expect(y).toBeGreaterThan(FIELD.bottom + 30);
      }
    }
  });

  test('ein oder zwei je Wurf, und zwei bleiben in getrennten Hälften', () => {
    const throws = throwMany(100);
    expect(new Set(throws.map((items) => items.length))).toEqual(new Set([1, 2]));
    for (const [first, second] of throws) {
      if (!second) continue;
      for (let age = 0; age < 3000; age += 100) {
        expect(Math.abs(at(first!, age).x - at(second, age).x)).toBeGreaterThan(50);
      }
    }
  });

  test('der nächste Wurf kommt nach 1,15 bis 1,55 Sekunden', () => {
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
    const round = new Round(seeded());
    for (let i = 0; i < hertz; i++) round.advance(1000 / hertz);
    expect(round.flying[0]!.age).toBeCloseTo(1000, 6);
  });

  test('verschwinden nach ihrem Flug', () => {
    const round = new Round(seeded());
    round.advance(10);
    const { id, duration } = round.flying[0]!;
    for (let time = 0; time < duration; time += 10) round.advance(10);
    expect(round.flying.some((item) => item.id === id)).toBe(false);
  });

  test('10 Sekunden Unterbrechung spulen das Spiel nicht vor', () => {
    const round = new Round(seeded());
    round.advance(10);
    const before = round.flying[0]!.age;
    round.advance(10_000);
    expect(round.flying[0]!.age - before).toBeLessThanOrEqual(50);
  });
});

test('zwischen zwei Mal Schimmel fliegen immer 6 bis 10 Zutaten', () => {
  const gaps: number[] = [];
  let gap = 0;
  for (const { kind } of throwMany(230).flat()) {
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

  test('nicht hinter dem Ofen', () => {
    const hidden = { ...item, age: 0 };
    const { x, y: hiddenY } = positionOf(hidden);
    expect(isHit(hidden, { x: x - 50, y: hiddenY }, { x: x + 50, y: hiddenY })).toBe(false);
  });
});
