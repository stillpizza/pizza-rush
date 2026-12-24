import { describe, expect, test } from 'vitest';
import { giveBase, rollOut } from './helpers';
import { INGREDIENTS } from '../../src/core/ingredients';
import { FALL_MS, OVERLOAD_MS, Round, type RoundEvent } from '../../src/core/round';

/** Alle Zutaten fallen in der angegebenen Spalte, der Boden liegt in der Mitte. */
const inColumn = (column: number) => giveBase(new Round(() => (column + 0.5) / 3));

function run(round: Round, ms: number, step = 10): RoundEvent[] {
  const events: RoundEvent[] = [];
  for (let time = 0; time < ms - 1e-6; time += step) events.push(...round.advance(step));
  return events;
}

function runUntil(round: Round, type: RoundEvent['type'], step = 10): number {
  for (let time = step; time < 60_000; time += step) {
    if (round.advance(step).some((event) => event.type === type)) return time;
  }
  throw new Error(`${type} kam nicht`);
}

test('beginnt ohne Boden, Teig und Pizza im Ofen, und Zutaten fallen', () => {
  const round = new Round(Math.random);
  expect(round.hasBase).toBe(false);
  expect(round.dough.present).toBe(false);
  expect(round.oven.pizzas).toEqual([]);
  expect(round.toppings).toEqual([]);
  round.advance(10);
  expect(round.falling).toHaveLength(1);
});

describe('Zutaten fallen', () => {
  test.each([60, 120])('braucht bei %i Hz 2,6 Sekunden', (hertz) => {
    const step = 1000 / hertz;
    const time = runUntil(inColumn(1), 'landed', step);
    expect(time).toBeGreaterThanOrEqual(2600);
    expect(time).toBeLessThan(2600 + 2 * step);
  });

  test.each([60, 120])('erscheint bei %i Hz alle 0,6 Sekunden', (hertz) => {
    const round = inColumn(0);
    run(round, 2500, 1000 / hertz);
    const ages = round.falling.map((item) => item.age);
    expect(ages).toHaveLength(5);
    ages.slice(1).forEach((age, i) => expect(ages[i]! - age).toBeCloseTo(600, 6));
  });

  test('alle Zutaten und Spalten kommen vor', () => {
    const first = [0, 0.3, 0.6, 0.99].map((value) => {
      const round = new Round(() => value);
      round.advance(10);
      return round.falling[0]!;
    });
    expect(first.map((item) => item.kind)).toEqual([...INGREDIENTS]);
    expect(first.map((item) => item.column)).toEqual([0, 0, 1, 2]);
  });

  test('10 Sekunden Unterbrechung spulen das Spiel nicht vor', () => {
    const round = inColumn(1);
    run(round, 1000);
    const before = round.falling[0]!.age;
    round.advance(10_000);
    expect(round.falling[0]!.age - before).toBeLessThanOrEqual(50);
    expect(round.toppings).toEqual([]);
  });
});

test('keine von 100 Zutaten fällt im Ofen', () => {
  const round = giveBase(new Round(Math.random));
  round.moveTo(3);
  const columns = new Map<number, number>();
  while (columns.size < 100) {
    round.advance(50);
    for (const item of round.falling) columns.set(item.id, item.column);
  }
  expect(Math.max(...columns.values())).toBeLessThanOrEqual(2);
  expect(round.toppings).toEqual([]);
});

describe('Pizzaboden bewegen', () => {
  test('folgt frei und rastet in der nächsten Spalte ein', () => {
    const round = inColumn(0);
    round.moveTo(1.6);
    expect(round.base).toBe(1.6);
    round.release();
    expect(round.base).toBe(2);
    round.moveTo(0.4);
    round.release();
    expect(round.base).toBe(0);
  });

  test('bleibt am Rand stehen', () => {
    const round = inColumn(0);
    round.moveTo(5);
    expect(round.base).toBe(3);
    round.moveTo(-5);
    expect(round.base).toBe(0);
  });

  test('geht pro Tastendruck eine Spalte weiter', () => {
    const round = inColumn(0);
    round.step(1);
    expect(round.base).toBe(2);
    round.step(1);
    expect(round.base).toBe(2);
    round.step(-1);
    expect(round.base).toBe(1);
  });
});

describe('Zutat landet', () => {
  test('in der Spalte des Bodens, auch drei nacheinander', () => {
    const round = inColumn(1);
    run(round, FALL_MS + 2 * 600 + 20);
    expect(round.toppings).toHaveLength(3);
  });

  test('fällt in einer anderen Spalte vorbei und verschwindet', () => {
    const round = inColumn(0);
    run(round, 2700);
    expect(round.falling[0]!.age).toBeGreaterThan(FALL_MS);
    run(round, 10_000);
    expect(round.toppings).toEqual([]);
    expect(round.falling.length).toBeLessThan(8);
  });

  test('zwischen zwei Spalten zählt die nächstgelegene', () => {
    const near = inColumn(1);
    near.moveTo(1.45);
    run(near, 2700);
    expect(near.toppings).toHaveLength(1);

    const far = inColumn(1);
    far.moveTo(1.55);
    run(far, 2700);
    expect(far.toppings).toHaveLength(0);
  });
});

describe('Kein Boden auf den Spalten', () => {
  test('10 Sekunden lang fallen alle Zutaten vorbei', () => {
    const round = new Round(() => 0.5);
    for (const column of [0, 1, 2]) {
      round.moveTo(column);
      expect(run(round, 3400)).toEqual([]);
    }
    expect(round.toppings).toEqual([]);
  });

  test('Pfeiltasten und Loslassen bringen nichts in den Ofen', () => {
    const round = new Round(() => 0.5);
    for (let i = 0; i < 5; i++) expect(round.step(1)).toBeNull();
    expect(round.release()).toBeNull();
    expect(round.oven.pizzas).toEqual([]);
    expect(round.hasBase).toBe(false);
  });
});

describe('Überladen', () => {
  test('8 Zutaten gehen gut, die 9. nicht', () => {
    const round = inColumn(1);
    const before = run(round, FALL_MS + 7 * 600 + 20);
    expect(round.toppings).toHaveLength(8);
    expect(before.some((event) => event.type === 'overloaded')).toBe(false);

    runUntil(round, 'overloaded');
    expect(round.toppings).toHaveLength(9);
    expect(round.overloaded).toBe(true);
    expect(round.falling).toEqual([]);
  });

  test('nach 1,5 Sekunden geht es weiter, ein neuer Boden kommt nicht von selbst', () => {
    const round = inColumn(1);
    runUntil(round, 'overloaded');
    expect(round.hasBase).toBe(false);
    round.dough.place();
    rollOut(round.dough);
    round.dough.addSauce();
    expect(round.placeBase(1)).toBe(false);
    expect(round.dough.ready).toBe(true);
    expect(run(round, OVERLOAD_MS - 10)).toEqual([]);
    expect(round.falling).toEqual([]);
    expect(round.advance(10)).toEqual([{ type: 'cleared' }]);
    expect(round.toppings).toEqual([]);
    expect(round.hasBase).toBe(false);
    round.advance(10);
    expect(round.falling).toHaveLength(1);
    expect(round.placeBase(1)).toBe(true);
  });

  test('der Teig im Ausrollbereich bleibt, wie er ist', () => {
    const round = inColumn(1);
    round.dough.place();
    rollOut(round.dough, 4);
    runUntil(round, 'overloaded');
    expect(round.dough.taps).toBe(4);
    rollOut(round.dough, 2);
    round.dough.addSauce();
    expect(round.dough.ready).toBe(true);
    runUntil(round, 'cleared');
    expect(round.dough.ready).toBe(true);
  });
});
