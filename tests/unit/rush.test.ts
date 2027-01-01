import { describe, expect, test } from 'vitest';
import { Queue, type Customer } from '../../src/core/customers';
import { Thrower } from '../../src/core/flight';
import { INGREDIENTS, MEATS } from '../../src/core/ingredients';
import { ENDLESS, RUSHES, type Rush } from '../../src/core/plan';
import { seeded } from './helpers';

interface Arrival {
  readonly customer: Customer;
  readonly rush: Rush | null;
  readonly gapMs: number;
}

/** Wer nacheinander kommt, wenn jeder gleich bedient wird und seine Pizza bekommt. */
function arrivals(count: number, seed = 1): Arrival[] {
  let sold = 0;
  const queue = new Queue(seeded(seed), ENDLESS, undefined, () => sold);
  const all: Arrival[] = [{ customer: queue.serveFirst()!, rush: null, gapMs: 0 }];
  let gapMs = 0;
  while (all.length < count) {
    queue.advance(50);
    gapMs += 50;
    const customer = queue.serveFirst();
    if (!customer) continue;
    all.push({ customer, rush: queue.rush?.kind ?? null, gapMs });
    sold++;
    gapMs = 0;
  }
  return all;
}

const of = (all: readonly Arrival[], kind: Rush) => all.filter(({ rush }) => rush === kind);
const sum = (values: readonly number[]) => values.reduce((total, value) => total + value, 0);

describe('Ansturm im endlosen Spiel', () => {
  test('nach je zehn Pizzen sechs Kunden lang, erst jeder einmal', () => {
    const kinds = arrivals(60).map(({ rush }) => rush);
    expect(kinds.slice(0, 11).every((kind) => kind === null)).toBe(true);
    const runs = kinds
      .map((kind, i) => ({ kind, first: kind !== null && kind !== kinds[i - 1], at: i }))
      .filter(({ first }) => first);
    expect(runs.slice(0, 4).map(({ at }) => at)).toEqual([11, 21, 31, 41]);
    expect(
      runs
        .slice(0, 4)
        .map(({ kind }) => kind!)
        .sort(),
    ).toEqual([...RUSHES].sort());
    for (const kind of RUSHES) expect(of(arrivals(50), kind)).toHaveLength(6);
  });

  test('zu zweit und zu dritt kommen sie dicht hintereinander, im Mittel aber nicht schneller', () => {
    const all = arrivals(50);
    const close = (kind: Rush) => of(all, kind).map(({ gapMs }) => gapMs < 2100);
    expect(close('pairs')).toEqual([false, true, false, true, false, true]);
    expect(close('waves')).toEqual([false, true, true, false, true, true]);
    // Nach dem ersten Paar ist länger Ruhe.
    const gaps = of(all, 'pairs').map(({ gapMs }) => gapMs);
    expect(sum(gaps.slice(1, 5)) / 4).toBeGreaterThan(5000);
  });

  test('ohne Fleisch bestellt niemand Salami oder Speck', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const meatless = of(arrivals(50, seed), 'meatless');
      const kinds = meatless.flatMap(({ customer }) =>
        customer.order.items.map(({ kind }) => kind),
      );
      expect(kinds.some((kind) => MEATS.includes(kind))).toBe(false);
    }
  });

  test('in Eile ist jeder zweite', () => {
    const guests = of(arrivals(50), 'hurried').map(({ customer }) => customer.guest);
    expect(guests).toEqual(['hurried', null, 'hurried', null, 'hurried', null]);
  });
});

test('ab der 20. verkauften Pizza hat jede Bestellung drei Zutaten', () => {
  const sizes = arrivals(80, 3).map(({ customer }) => customer.order.items.length);
  expect(new Set(sizes.slice(0, 20))).toEqual(new Set([2, 3]));
  expect(new Set(sizes.slice(22))).toEqual(new Set([3]));
});

test('bei doppelter Häufigkeit liegen zwischen zwei Mal Schimmel 7 bis 10 Zutaten', () => {
  const thrower = new Thrower(seeded(), () => 2);
  const gaps: number[] = [];
  let gap = 0;
  while (gaps.length < 200) {
    for (const { kind } of thrower.advance(50, INGREDIENTS)) {
      if (kind !== 'mold') gap++;
      else {
        gaps.push(gap);
        gap = 0;
      }
    }
  }
  expect(Math.min(...gaps)).toBe(7);
  expect(Math.max(...gaps)).toBe(10);
});
