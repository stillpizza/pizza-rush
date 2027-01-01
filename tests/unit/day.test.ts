import { describe, expect, test } from 'vitest';
import type { Cue } from '../../src/core/cues';
import { profitOf, starsFor } from '../../src/core/day';
import type { Stage } from '../../src/core/oven';
import { Round } from '../../src/core/round';
import { DAYS, type Day } from '../../src/core/story';
import { addToppings, bakeNext, rollOut, run, seeded } from './helpers';

const [MONDAY, , , , FRIDAY] = DAYS;
/** Wie der Freitag, aber niemand hat es eilig. */
const PLAIN: Day = { ...FRIDAY, hurriedOneIn: 0, extraGoal: 0 };
const newDay = (onCue?: (cue: Cue) => void, day: Day = PLAIN) => new Round(seeded(), onCue, day);

/** Bezahlt und belegt die Pizza für die nächste Bestellung und backt sie bis zu dieser Stufe. */
function bake(round: Round, stageOff = 0) {
  const { order } = round.current!.customer;
  round.placeDough();
  rollOut(round.dough);
  round.dough.addSauce();
  addToppings(
    round,
    order.items.flatMap(({ kind, count }) => Array.from({ length: count }, () => kind)),
  );
  const pizza = round.bake()!;
  const stages: Stage[] = ['raw', 'light', 'classic', 'crisp', 'burnt'];
  let stage = stages.indexOf(order.stage ?? 'light') + stageOff;
  // Kross und eine Stufe später wäre verbrannt.
  if (stageOff === 1 && stages[stage] === 'burnt') stage -= 2;
  pizza.bakedMs = stage * 6000;
  return pizza;
}

/** Bedient den nächsten Kunden, sobald einer da ist, auf Wunsch mit falscher Backstufe. */
function serve(round: Round, stageOff = 0) {
  while (round.queue.waiting.length === 0) round.advance(50);
  const { order } = round.accept()!.customer;
  round.takeOut(bake(round, stageOff).id);
  for (let mark = 0; mark < order.pieces / 2; mark++) round.board.cut(mark);
  for (const kind of order.garnishes) round.scatter(kind);
  round.pack();
  return round.collect()!;
}

describe('Sterne nach Gewinn', () => {
  test.each([
    [-19, 0],
    [15, 0],
    [16, 1],
    [27, 1],
    [28, 2],
    [39, 2],
    [40, 3],
    [48, 3],
  ])('%i $ Gewinn: %i Sterne', (profit, stars) => {
    expect(starsFor(profit, PLAIN)).toBe(stars);
  });
});

describe('Arbeitstag', () => {
  test('acht perfekte Pizzen bringen 48 $, dann ist der Tag vorbei', () => {
    const cues: Cue[] = [];
    const round = newDay((cue) => cues.push(cue));
    expect(round.money).toBe(20);
    for (let i = 0; i < 8; i++) {
      expect(round.over).toBe(false);
      serve(round);
    }
    expect(round.done).toBe(true);
    expect(round.over).toBe(true);
    expect(round.summary).toMatchObject({ perfect: 8, flawed: 0, missed: 0, burnt: 0, tips: 24 });
    expect(profitOf(round.summary)).toBe(48);
    expect(round.money).toBe(68);
    run(round, 1000);
    expect(cues.filter((cue) => cue === 'over')).toHaveLength(1);
  });

  test('zweimal die falsche Backstufe lässt noch 40 $ und drei Sterne', () => {
    const round = newDay();
    for (let i = 0; i < 8; i++) serve(round, i < 2 ? 1 : 0);
    expect(round.summary).toMatchObject({ perfect: 6, flawed: 2, tips: 20 });
    expect(profitOf(round.summary)).toBe(40);
    expect(starsFor(40, PLAIN)).toBe(3);
  });

  test.each(DAYS)('$id lässt sich ohne Fehler spielen und bringt drei Sterne', (day) => {
    const round = newDay(undefined, day);
    while (!round.over) serve(round);
    expect(round.summary).toMatchObject({ perfect: day.customers, flawed: 0, missed: 0 });
    // Eilige geben 3 $ mehr Trinkgeld, die Kritik 17 $.
    const extra = { '1.5': 6, '1.6': 6, '1.7': 6 + 17 }[day.id as string] ?? 0;
    expect(profitOf(round.summary)).toBe(6 * day.customers + extra);
    expect(starsFor(6 * day.customers + extra, day)).toBe(3);
  });

  test('nach dem letzten Kunden am Montag kommt niemand mehr', () => {
    const round = newDay(undefined, MONDAY);
    for (let i = 0; i < 3; i++) serve(round);
    while (round.queue.waiting.length === 0) round.advance(50);
    round.accept();
    run(round, 60_000, 50);
    expect(round.queue.waiting).toHaveLength(0);
    expect(round.queue.missed).toBe(0);
    expect(round.over).toBe(false);
  });

  test('eine verbrannte Pizza kostet nur, der Kunde wartet weiter', () => {
    const round = newDay();
    for (let i = 0; i < 7; i++) serve(round);
    while (round.queue.waiting.length === 0) round.advance(50);
    round.accept();
    const { money } = round;
    const pizza = bake(round);
    const cost = money - round.money;
    pizza.bakedMs = 24_000;
    expect(round.takeOut(pizza.id)).toBe('burnt');
    expect(round.over).toBe(false);
    expect(round.summary.burnt).toBe(1);
    expect(profitOf(round.summary)).toBe(7 * 6 - cost);
  });

  test('pleite endet der Tag auch vor dem letzten Kunden', () => {
    const round = newDay();
    round.accept();
    const pizza = bakeNext(round)!;
    round.money = 1;
    pizza.bakedMs = 24_000;
    round.takeOut(pizza.id);
    expect(round.over).toBe(true);
    expect(round.done).toBe(false);
    expect(profitOf(round.summary)).toBe(-19);
  });
});

describe('Kunden verpassen', () => {
  test('wer vier Minuten nichts annimmt, verpasst vier von acht', () => {
    const round = newDay();
    run(round, 240_000, 50);
    expect(round.queue.waiting).toHaveLength(4);
    expect(round.queue.missed).toBe(4);
    run(round, 120_000, 50);
    expect(round.queue.missed).toBe(4);
    for (let i = 0; i < 4; i++) {
      expect(round.over).toBe(false);
      serve(round);
    }
    expect(round.queue.waiting).toHaveLength(0);
    expect(round.over).toBe(true);
    expect(round.summary.missed).toBe(4);
  });

  test('wird vorher ein Platz frei, stellt sich der nächste an', () => {
    const round = newDay();
    while (round.queue.waiting.length < 4) round.advance(50);
    round.accept();
    run(round, 27_000, 50);
    expect(round.queue.waiting).toHaveLength(4);
    expect(round.queue.missed).toBe(0);
  });

  test.each([
    [1, 42, 3],
    [2, 36, 2],
  ])('mit %i verpassten Kunden sind es %i $ und %i Sterne', (missed, profit, stars) => {
    const round = newDay();
    while (round.queue.missed < missed) round.advance(50);
    // Schnell genug, dass niemand mehr dazukommt, bevor Platz ist. Die Wartenden sind noch zufrieden.
    for (const customer of round.queue.waiting) customer.waitedMs = 0;
    while (!round.over) serve(round);
    expect(round.summary).toMatchObject({ perfect: 8 - missed, missed });
    expect(profitOf(round.summary)).toBe(profit);
    expect(starsFor(profit, PLAIN)).toBe(stars);
  });

  test('im endlosen Spiel ist nach dem zehnten verpassten Kunden Schluss', () => {
    const cues: Cue[] = [];
    const round = new Round(seeded(), (cue) => cues.push(cue));
    serve(round);
    while (round.queue.waiting.length === 0) round.advance(50);
    round.accept();
    bake(round);
    while (round.queue.missed < 9) round.advance(50);
    expect(round.over).toBe(false);
    while (round.queue.missed < 10) round.advance(50);
    // Auch wenn noch eine Pizza im Ofen liegt und Geld da ist.
    expect(round.oven.pizzas).toHaveLength(1);
    expect(round.tooManyMissed).toBe(true);
    expect(round.over).toBe(true);
    const played = round.playedMs;
    run(round, 60_000, 50);
    expect(round.queue.missed).toBe(10);
    expect(round.playedMs).toBe(played);
    expect(round.summary).toMatchObject({ perfect: 1, flawed: 0, missed: 10 });
    expect(cues.filter((cue) => cue === 'over')).toHaveLength(1);
  });

  test('pleite ist etwas anderes als zu viele verpasste Kunden', () => {
    const round = new Round(seeded());
    round.money = 1;
    expect(round.over).toBe(true);
    expect(round.tooManyMissed).toBe(false);
  });

  test('im endlosen Spiel kommen weiter Kunden, und nach acht Pizzen ist nicht Schluss', () => {
    const round = new Round(seeded());
    for (let i = 0; i < 9; i++) serve(round);
    expect(round.over).toBe(false);
    run(round, 30_000, 50);
    expect(round.queue.waiting.length).toBeGreaterThan(0);
  });
});
