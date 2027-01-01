import { describe, expect, test } from 'vitest';
import { moodOf, patienceOf, Queue, type Guest } from '../../src/core/customers';
import { hintInSight, HINTS, type Hint } from '../../src/core/hints';
import { isPerfect } from '../../src/core/money';
import { ENDLESS, type Plan } from '../../src/core/plan';
import { Round } from '../../src/core/round';
import { DAYS } from '../../src/core/story';
import { finish, hang, rollOut, seeded, TWO_TOMATOES_ONE_CHEESE } from './helpers';

const [, , , THURSDAY, FRIDAY, SATURDAY, SUNDAY] = DAYS;

/** Wer an diesem Tag nacheinander kommt. */
function guestsOn(plan: Plan, seed: number): (Guest | null)[] {
  const queue = new Queue(seeded(seed), plan);
  const guests = [queue.serveFirst()!.guest];
  while (guests.length < plan.customers) {
    queue.advance(50);
    const next = queue.serveFirst();
    if (next) guests.push(next.guest);
  }
  return guests;
}

describe('Wer kommt', () => {
  test.each([
    ['1.5', FRIDAY],
    ['1.6', SATURDAY],
  ])('am Tag %s hat es in jeder Hälfte einer eilig, nie der erste', (_, day) => {
    const places = new Set<number>();
    for (let seed = 1; seed <= 60; seed++) {
      const guests = guestsOn(day, seed * 7919);
      for (const half of [guests.slice(0, 4), guests.slice(4)]) {
        expect(half.filter((guest) => guest === 'hurried')).toHaveLength(1);
        expect(half[0]).toBeNull();
      }
      guests.forEach((guest, place) => guest && places.add(place));
    }
    expect([...places].sort()).toEqual([1, 2, 3, 5, 6, 7]);
  });

  test('am Sonntag kommen zwei Eilige und zuletzt die Kritik', () => {
    for (let seed = 1; seed <= 60; seed++) {
      const guests = guestsOn(SUNDAY, seed * 7919);
      expect(guests.filter((guest) => guest === 'hurried')).toHaveLength(2);
      expect(guests.indexOf('critic')).toBe(9);
    }
  });

  test('vorher und im endlosen Spiel kommt niemand Besonderes', () => {
    expect(guestsOn(THURSDAY, 1).every((guest) => guest === null)).toBe(true);
    expect(guestsOn({ ...ENDLESS, customers: 40 }, 1).every((guest) => guest === null)).toBe(true);
  });
});

test('wer es eilig hat, ist nach 60 Sekunden ungeduldig, nach 90 verärgert, nach 120 am Ende', () => {
  const at = (seconds: number) => ({ guest: 'hurried' as const, waitedMs: seconds * 1000 });
  expect([59, 60, 89, 90].map((seconds) => moodOf(at(seconds)))).toEqual([
    'happy',
    'impatient',
    'impatient',
    'angry',
  ]);
  expect(patienceOf(at(120))).toBe(0);
});

describe('Was sie zahlen', () => {
  const pay = (guest: Guest | null, slips: { stage?: 'light'; cuts?: number } = {}) => {
    const round = new Round(seeded());
    const { ticket } = finish(round, slips);
    Object.assign(ticket.customer, { guest });
    const bill = round.collect()!;
    return { ...bill, perfect: isPerfect(bill) };
  };

  test.each([
    [null, {}, { price: 8, tip: 3, total: 11, perfect: true }],
    ['hurried', {}, { price: 8, tip: 6, total: 14, perfect: true }],
    ['hurried', { stage: 'light' }, { price: 6, tip: 2, total: 8, perfect: false }],
    ['critic', {}, { price: 8, tip: 20, total: 28, perfect: true }],
    ['critic', { stage: 'light' }, { price: 0, tip: 0, total: 0, perfect: false }],
    ['critic', { cuts: 0 }, { price: 0, tip: 0, total: 0, perfect: false }],
  ] as const)('%s mit %o', (guest, slips, bill) => {
    expect(pay(guest, slips)).toEqual(bill);
  });

  test('der Kritik darf auch das Warten nicht zu lang werden', () => {
    const round = new Round(seeded());
    const { ticket } = finish(round);
    Object.assign(ticket.customer, { guest: 'critic', waitedMs: 90_000 });
    expect(round.collect()!.total).toBe(0);
  });
});

test('wer es eilig hat, ist als Nächstes dran, aber nicht vor einer angefangenen Pizza', () => {
  const round = new Round(seeded());
  const first = hang(round, TWO_TOMATOES_ONE_CHEESE);
  const second = hang(round, TWO_TOMATOES_ONE_CHEESE);
  Object.assign(second.customer, { guest: 'hurried' });
  expect(round.open).toEqual([second, first]);
  Object.assign(second.customer, { guest: null });
  round.placeDough();
  rollOut(round.dough);
  round.dough.addSauce();
  round.advance(50);
  Object.assign(second.customer, { guest: 'hurried' });
  expect(round.open).toEqual([first, second]);
});

test('am Tresen erklärt ein Hinweis den besonderen Gast, sobald er vorne steht, nur einmal', () => {
  const round = new Round(seeded(), undefined, FRIDAY);
  const none = new Set<Hint>();
  while (round.queue.waiting.length < 4) round.advance(50);
  expect(hintInSight(round, FRIDAY, none)).toBeNull();
  while (round.queue.waiting[0]!.guest !== 'hurried') round.queue.serveFirst();
  expect(hintInSight(round, FRIDAY, none)).toBe('hurried');
  expect(hintInSight(round, FRIDAY, new Set(HINTS))).toBeNull();
  round.goTo('prep');
  expect(hintInSight(round, FRIDAY, none)).toBeNull();
});
