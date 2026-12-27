import { describe, expect, test } from 'vitest';
import { moodOf, patienceOf, type Customer } from '../../src/core/customers';
import { Round } from '../../src/core/round';
import { finish, run, seeded } from './helpers';

const waitedFor = (seconds: number): Customer => ({
  id: 0,
  look: 0,
  order: { items: [], stage: 'classic' },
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

  test('danach kommt alle 18 bis 26 Sekunden einer, solange Platz ist', () => {
    const round = new Round(seeded());
    run(round, 10_100, 50);
    const gaps: number[] = [];
    let gap = 0;
    let last = round.queue.waiting.at(-1)!.id;
    for (let time = 0; time < 600_000; time += 50) {
      round.advance(50);
      gap += 50;
      const newest = round.queue.waiting.at(-1)!.id;
      if (newest === last) continue;
      gaps.push(gap);
      gap = 0;
      last = newest;
      if (round.queue.waiting.length > 2) round.queue.serveFirst();
    }
    expect(gaps.length).toBeGreaterThan(20);
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(17_900);
    expect(Math.max(...gaps)).toBeLessThanOrEqual(26_100);
  });

  test('höchstens vier warten, und niemand geht weg', () => {
    const round = new Round(seeded());
    const first = round.queue.waiting[0]!;
    run(round, 300_000, 50);
    expect(round.queue.waiting).toHaveLength(4);
    expect(round.queue.waiting[0]).toBe(first);
    expect(first.waitedMs).toBeCloseTo(300_000, 3);
  });

  test('wer nebeneinander wartet, sieht verschieden aus', () => {
    const round = new Round(seeded());
    run(round, 100_000, 50);
    const looks = round.queue.waiting.map((customer) => customer.look);
    expect(looks).toHaveLength(4);
    expect(new Set(looks).size).toBe(4);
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
