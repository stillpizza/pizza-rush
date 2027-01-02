import { describe, expect, test } from 'vitest';
import { moodOf, patienceOf, Queue, type Customer } from '../../src/core/customers';
import { STAGE_MS } from '../../src/core/oven';
import { ENDLESS } from '../../src/core/plan';
import { Round } from '../../src/core/round';
import { bakeNext, finish, hang, run, seeded } from './helpers';

const waitedFor = (seconds: number): Customer => ({
  id: 0,
  look: 0,
  order: { items: [], stage: 'classic', pieces: 4, garnishes: [] },
  guest: null,
  waitedMs: seconds * 1000,
});

describe('Kunden stellen sich an', () => {
  test('einer steht schon da, nach 10 Sekunden kommt der zweite', () => {
    const round = new Round(seeded());
    expect(round.queue.waiting).toHaveLength(1);
    run(round, 9900);
    expect(round.queue.waiting).toHaveLength(1);
    run(round, 1100);
    expect(round.queue.waiting).toHaveLength(2);
  });

  /** Abstände zwischen Kunden, wenn schon so viele Pizzen verkauft sind. */
  function gapsAfter(sold: number): number[] {
    // Ohne Ansturm, der seine eigenen Abstände hat.
    const plan = { ...ENDLESS, rush: { everySold: Infinity, customers: 0 } };
    const round = new Round(seeded(), undefined, plan);
    round.sold = sold;
    run(round, 10_100, 50);
    const gaps: number[] = [];
    let gap = 0;
    let last = round.queue.waiting.at(-1)!.id;
    for (let time = 0; time < 1_200_000; time += 50) {
      round.advance(50);
      gap += 50;
      const newest = round.queue.waiting.at(-1)!.id;
      if (newest === last) continue;
      // Der erste Abstand begann schon vor der Messung.
      if (last > 1) gaps.push(gap);
      gap = 0;
      last = newest;
      if (round.queue.waiting.length > 2) round.queue.serveFirst();
    }
    return gaps;
  }

  test.each([
    [0, 18_000, 26_000],
    [10, 16_000, 24_000],
    [20, 13_000, 21_000],
    [40, 7000, 15_000],
    [60, 6000, 14_000],
    [200, 1000, 9000],
  ])('nach %i verkauften Pizzen kommt alle %i bis %i ms einer', (sold, min, max) => {
    const gaps = gapsAfter(sold);
    expect(gaps.length).toBeGreaterThan(40);
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(min - 50);
    expect(Math.min(...gaps)).toBeLessThan(min + 1000);
    expect(Math.max(...gaps)).toBeLessThanOrEqual(max + 50);
    expect(Math.max(...gaps)).toBeGreaterThan(max - 1000);
  });

  test('ein Verkauf verkürzt den nächsten Abstand, ein neues Spiel beginnt wieder von vorn', () => {
    const gapAfter = (sales: number) => {
      const round = new Round(() => 0.5);
      for (let i = 0; i < sales; i++) {
        finish(round);
        round.collect();
      }
      run(round, 10_050, 50);
      let ms = 0;
      while (round.queue.waiting.length < 3) {
        round.advance(50);
        ms += 50;
      }
      return ms;
    };
    const fresh = gapAfter(0);
    expect(gapAfter(4)).toBeCloseTo(fresh - 800, -2);
    expect(gapAfter(0)).toBe(fresh);
  });

  test('höchstens vier warten, und niemand geht weg', () => {
    const queue = new Queue(seeded());
    const [oldest] = queue.waiting;
    for (let i = 0; i < 6000; i++) queue.advance(50);
    expect(queue.waiting).toHaveLength(4);
    expect(queue.waiting[0]).toBe(oldest);
    expect(oldest!.waitedMs).toBeCloseTo(300_000, 3);
  });

  test('auch bei acht Kunden am Tresen sieht keiner aus wie ein anderer', () => {
    // So lange, dass sonst längst zu viele verpasst wären.
    const round = new Round(seeded(), undefined, { ...ENDLESS, maxMissed: Infinity });
    const looks = () =>
      [...round.queue.waiting, ...round.expecting.map(({ customer }) => customer)].map(
        ({ look }) => look,
      );
    // Der erste wartet die ganze Zeit, die anderen kommen und gehen.
    round.accept();
    for (let i = 0; i < 40; i++) {
      run(round, 27_000, 50);
      if (i > 5 && round.rail.full) round.rail.remove(round.rail.tickets[1 + (i % 3)]!);
      if (i % 2) round.accept();
      expect(new Set(looks()).size).toBe(looks().length);
    }
    while (!round.rail.full) round.accept();
    run(round, 110_000, 50);
    expect(looks()).toHaveLength(8);
    expect(new Set(looks()).size).toBe(8);
  });
});

describe('Kunden warten auf ihre Pizza', () => {
  const numbers = (round: Round) => round.expecting.map(({ number }) => number);

  test('nach dem Annehmen steht derselbe Kunde bei den Wartenden, bis er bezahlt hat', () => {
    const round = new Round(seeded());
    const customer = round.queue.waiting[0]!;
    expect(round.expecting).toEqual([]);
    const ticket = round.accept()!;
    expect(ticket.customer).toBe(customer);
    expect(round.expecting).toEqual([ticket]);
    bakeNext(round)!.bakedMs = 2 * STAGE_MS;
    round.takeOut(round.oven.pizzas[0]!.id);
    round.pack();
    expect(round.expecting).toEqual([ticket]);
    round.collect();
    expect(round.expecting).toEqual([]);
  });

  test('vorne steht, wessen Pizza am längsten bereitsteht, dann, wer am längsten wartet', () => {
    const round = new Round(seeded());
    for (let i = 0; i < 4; i++) hang(round);
    expect(numbers(round)).toEqual([1, 2, 3, 4]);
    const pizzas = [1, 2, 3].map(() => bakeNext(round)!);
    for (const slot of [2, 1]) {
      pizzas[slot]!.bakedMs = 2 * STAGE_MS;
      round.takeOut(pizzas[slot]!.id);
    }
    // An der Station Anrichten hilft noch nicht, erst der Karton zählt.
    expect(numbers(round)).toEqual([1, 2, 3, 4]);
    round.pack();
    expect(numbers(round)).toEqual([3, 1, 2, 4]);
    round.pack();
    expect(numbers(round)).toEqual([3, 2, 1, 4]);
    round.collect();
    expect(numbers(round)).toEqual([2, 1, 4]);
  });
});

describe('Geduld', () => {
  test.each([
    [0, 'happy', 1],
    [89.9, 'happy', 0.5],
    [90, 'impatient', 0.5],
    [134.9, 'impatient', 0.25],
    [135, 'angry', 0.25],
    [180, 'angry', 0],
    [300, 'angry', 0],
  ])('nach %d Sekunden: %s', (seconds, mood, patience) => {
    expect(moodOf(waitedFor(seconds))).toBe(mood);
    expect(patienceOf(waitedFor(seconds))).toBeCloseTo(patience, 2);
  });

  test('läuft vom Warten über das Backen bis zum Bezahlen durch', () => {
    const round = new Round(seeded());
    run(round, 60_000, 50);
    const { customer } = round.accept()!;
    run(round, 80_000, 50);
    expect(customer.waitedMs).toBeCloseTo(140_000, 3);
    expect(moodOf(customer)).toBe('angry');
  });

  test('läuft auch weiter, während die Pizza bereitsteht', () => {
    const round = new Round(seeded());
    const { ticket } = finish(round);
    run(round, 5000);
    expect(ticket.customer.waitedMs).toBeCloseTo(5000, 3);
  });

  test('eine Minute Unterbrechung kostet keine Geduld', () => {
    const round = new Round(seeded());
    round.advance(60_000);
    expect(round.queue.waiting[0]!.waitedMs).toBeLessThanOrEqual(50);
  });
});
