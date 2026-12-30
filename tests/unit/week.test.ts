import { describe, expect, test } from 'vitest';
import { GARNISHES, INGREDIENTS, type Garnish, type Ingredient } from '../../src/core/ingredients';
import type { Cue } from '../../src/core/cues';
import { createChoice, createExtras, createOrder, type Order } from '../../src/core/order';
import { signalOf, STAGE_MS } from '../../src/core/oven';
import { ENDLESS, type Plan } from '../../src/core/plan';
import { Round } from '../../src/core/round';
import { DAYS } from '../../src/core/story';
import {
  bakeNext,
  finish,
  giveDough,
  hang,
  portions,
  run,
  seeded,
  sliceThrough,
  TWO_TOMATOES_ONE_CHEESE,
} from './helpers';

const [MONDAY, TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY] = DAYS;

const start = (plan: Plan, seed = 1) => new Round(seeded(seed), undefined, plan);

function ordersOf(plan: Plan, count = 100): Order[] {
  const random = seeded();
  return Array.from({ length: count }, () => createOrder(random, plan));
}
const kindsOf = ({ items }: Order) => items.map(({ kind }) => kind);
const kindsIn = (orders: readonly Order[]) => new Set(orders.flatMap(kindsOf));
const garnishesIn = (orders: readonly Order[]) => new Set(orders.flatMap((o) => o.garnishes));
/** Wie viele Bestellungen das erfüllen. */
const count = (orders: readonly Order[], fits: (order: Order) => boolean) =>
  orders.filter(fits).length;

/** Der erste Kunde an 100 verschiedenen Tagen. */
const firstOrders = (plan: Plan) =>
  Array.from({ length: 100 }, (_, i) => start(plan, i + 1).queue.waiting[0]!.order);

/** Wann nach dem ersten Kunden die anderen kommen, wenn jeder gleich bedient ist. */
function arrivals(plan: Plan, seed = 1): number[] {
  const round = start(plan, seed);
  const times: number[] = [];
  for (let time = 50; time <= 400_000; time += 50) {
    round.queue.serveFirst();
    round.advance(50);
    if (round.queue.waiting.length > 0) times.push(time);
  }
  return times;
}
const gapsOf = (plan: Plan, seed = 1) =>
  arrivals(plan, seed).map((time, i, all) => time - (all[i - 1] ?? 0));

describe('Zutaten und Extras kommen nach und nach', () => {
  const FRESH: readonly (readonly (Ingredient | Garnish)[])[] = [
    ['tomato', 'cheese', 'salami', 'mushroom'],
    ['onion', 'pepper', 'bacon'],
    ['basil', 'rocket', 'parmesan'],
    ['corn', 'olive'],
    ['chili-oil', 'garlic-oil', 'chili', 'oregano'],
    ['broccoli', 'eggplant'],
    ['mozzarella'],
  ];

  test.each(DAYS.map((day, index) => [day.id, day, index] as const))(
    '%s hat nur, was bis dahin dazukam',
    (_id, day, index) => {
      const known = FRESH.slice(0, index + 1).flat();
      expect(day.fresh).toEqual(FRESH[index]);
      expect([...day.ingredients, ...day.garnishes].sort()).toEqual([...known].sort());
      const orders = ordersOf(day, 300);
      expect(kindsIn(orders)).toEqual(new Set(day.ingredients));
      expect(garnishesIn(orders)).toEqual(new Set(day.garnishes));
      const random = seeded();
      for (const order of orders) {
        const choice = createChoice(order, random, day);
        expect(new Set(choice).size).toBe(4);
        expect(choice).toEqual(expect.arrayContaining(kindsOf(order)));
        expect(day.ingredients).toEqual(expect.arrayContaining(choice));
        const extras = createExtras(order, random, day);
        expect(new Set(extras).size).toBe(day.garnishes.length ? 3 : 0);
        expect(extras).toEqual(expect.arrayContaining([...order.garnishes]));
        expect(day.garnishes).toEqual(expect.arrayContaining(extras));
      }
    },
  );

  test('schon 100 Kunden zeigen am Dienstag alle sieben Zutaten und am Sonntag alles', () => {
    expect(kindsIn(ordersOf(TUESDAY)).size).toBe(7);
    expect(garnishesIn(ordersOf(TUESDAY)).size).toBe(0);
    expect(kindsIn(ordersOf(SUNDAY))).toEqual(new Set(INGREDIENTS));
    expect(garnishesIn(ordersOf(SUNDAY))).toEqual(new Set(GARNISHES));
  });

  test('im endlosen Spiel gibt es alles von Anfang an', () => {
    expect(ENDLESS.ingredients).toEqual(INGREDIENTS);
    expect(ENDLESS.garnishes).toEqual(GARNISHES);
  });

  test('beim Schneiden fliegt nur, was es schon gibt, und Schimmel trifft nur das', () => {
    const round = start(TUESDAY);
    round.startCutting();
    const seen = new Set<string>();
    for (let time = 0; time < 60_000; time += 50) {
      round.advance(50);
      for (const { kind } of round.flying) seen.add(kind);
    }
    expect(seen).toEqual(new Set([...TUESDAY.ingredients, 'mold']));
    sliceThrough(round, ['onion', 'mold']);
    const stock = portions(round);
    for (const kind of INGREDIENTS) expect(stock[kind]).toBe(0);
  });

  test('ist alles voll, was es gibt, fliegt nichts Neues', () => {
    const round = start(TUESDAY);
    round.startCutting();
    for (const kind of TUESDAY.ingredients) round.stock.add(kind, 8);
    expect(round.stock.open).toEqual([]);
    run(round, 3000, 50);
    expect(round.flying).toEqual([]);
  });
});

describe('Montag zeigt den Grundablauf', () => {
  test('alle wünschen 4 Stücke und kein Extra', () => {
    for (const { pieces, garnishes } of ordersOf(MONDAY)) {
      expect([pieces, garnishes]).toEqual([4, []]);
    }
  });

  test('die Schalen bleiben voll, und geschnitten wird nicht', () => {
    const round = giveDough(start(MONDAY));
    expect(round.addTopping('tomato')).toBe('placed');
    expect(round.addTopping('tomato')).toBe('placed');
    expect(round.money).toBe(18);
    for (const kind of MONDAY.ingredients) expect(round.stock.count(kind)).toBe(8);
    round.accept();
    expect(round.short).toBe(false);
    round.startCutting();
    expect(round.cutting).toBe(false);
    run(round, 2000);
    expect(round.flying).toEqual([]);
  });

  /** Bringt die Pizza des einzigen Kunden aus dem Ofen. */
  function bake(round: Round, stages: number) {
    const { order } = round.current!.customer;
    const pizza = bakeNext(
      round,
      order.items.flatMap(({ kind, count }) => Array<Ingredient>(count).fill(kind)),
    )!;
    pizza.bakedMs = stages * STAGE_MS;
    return round.takeOut(pizza.id);
  }

  test('der nächste kommt erst 3 Sekunden nach dem Bezahlen', () => {
    const round = start(MONDAY);
    run(round, 30_000, 50);
    round.accept();
    run(round, 40_000, 50);
    expect(round.queue.waiting).toHaveLength(0);
    expect(bake(round, 2)).toBe('hit');
    round.pack();
    run(round, 10_000, 50);
    expect(round.queue.waiting).toHaveLength(0);
    round.collect();
    run(round, 2900, 50);
    expect(round.queue.waiting).toHaveLength(0);
    run(round, 100, 50);
    expect(round.queue.waiting).toHaveLength(1);
  });

  test('verbrennt die Pizza, wartet derselbe Kunde, und kein weiterer kommt', () => {
    const round = start(MONDAY);
    const ticket = round.accept()!;
    expect(bake(round, 4)).toBe('burnt');
    run(round, 60_000, 50);
    expect(round.queue.waiting).toHaveLength(0);
    expect(round.current).toBe(ticket);
  });
});

describe('Wünsche wachsen mit', () => {
  test.each([TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY])(
    'ab Dienstag sind es 4, 6 oder 8 Stücke: $id',
    (day) => {
      expect(new Set(ordersOf(day).map(({ pieces }) => pieces))).toEqual(new Set([4, 6, 8]));
    },
  );

  test('am Mittwoch wünschen etwa 7 von 10 ein Extra', () => {
    const orders = ordersOf(WEDNESDAY, 1000);
    const extras = count(orders, ({ garnishes }) => garnishes.length > 0);
    expect(extras).toBeGreaterThan(650);
    expect(extras).toBeLessThan(750);
  });

  test.each([FRIDAY, SATURDAY, SUNDAY])('jede Backstufe kommt etwa gleich oft vor: $id', (day) => {
    const orders = ordersOf(day, 1000);
    for (const wish of ['light', 'classic', 'crisp']) {
      const share = count(orders, ({ stage }) => stage === wish);
      expect(share).toBeGreaterThan(280);
      expect(share).toBeLessThan(390);
    }
  });
});

describe('Bräunung zählt ab Donnerstag', () => {
  const EARLY = [MONDAY, TUESDAY, WEDNESDAY];
  const ORDER: Order = { ...TWO_TOMATOES_ONE_CHEESE, stage: null };

  test.each(EARLY)('am $id wünscht niemand eine Backstufe', (day) => {
    expect(count(ordersOf(day), ({ stage }) => stage === null)).toBe(100);
  });

  test.each([THURSDAY, FRIDAY, SATURDAY, SUNDAY])('am $id wünschen alle eine', (day) => {
    expect(count(ordersOf(day), ({ stage }) => stage === null)).toBe(0);
  });

  test.each(['light', 'classic', 'crisp'] as const)('%s bringt den vollen Preis', (stage) => {
    const round = start(TUESDAY);
    const { result } = finish(round, { order: ORDER, stage });
    expect(result).toBe('hit');
    expect(round.collect()).toMatchObject({ total: 11, tip: 3 });
    expect(round.summary).toMatchObject({ perfect: 1, flawed: 0 });
  });

  test.each([
    [5000, 'raw', null],
    [5999, 'raw', null],
    [6000, 'hit', 'go'],
    [7000, 'hit', 'go'],
    [13_000, 'hit', 'go'],
    [20_999, 'hit', 'go'],
    [21_000, 'hit', 'late'],
    [22_000, 'hit', 'late'],
    [24_000, 'burnt', null],
  ] as const)('nach %i ms: %s, Meldung %s', (ms, result, signal) => {
    const round = start(MONDAY);
    hang(round, ORDER);
    const pizza = bakeNext(round)!;
    round.oven.advance(ms);
    expect(signalOf(pizza)).toBe(signal);
    expect(round.takeOut(pizza.id)).toBe(result);
  });

  test('die Glocke läutet einmal bei „zart“ und dann erst zum Alarm', () => {
    const cues: [number, Cue][] = [];
    let ms = 0;
    const round = new Round(seeded(), (cue) => cues.push([ms, cue]), MONDAY);
    hang(round, ORDER);
    bakeNext(round);
    cues.length = 0;
    for (ms = 50; ms <= 24_000; ms += 50) round.oven.advance(50);
    expect(cues).toEqual([
      [6000, 'ready'],
      [21_000, 'late'],
      [24_000, 'burnt'],
    ]);
  });

  test('am Donnerstag zahlt er bei falscher Backstufe 2 $ weniger und nur 1 $ Trinkgeld', () => {
    const round = start(THURSDAY);
    const { result } = finish(round, {
      order: { ...ORDER, stage: 'crisp' },
      stage: 'classic',
    });
    expect(result).toBe('early');
    expect(round.collect()).toMatchObject({ total: 7, tip: 1 });
  });
});

describe('Neues gleich beim ersten Kunden', () => {
  test.each([TUESDAY, WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY])('$id', (day) => {
    for (const order of firstOrders(day)) {
      const kinds = [...kindsOf(order), ...order.garnishes];
      expect(kinds.some((kind) => day.fresh.includes(kind))).toBe(true);
    }
  });

  test('am Donnerstag wünscht er dazu kross', () => {
    expect(firstOrders(THURSDAY).every(({ stage }) => stage === 'crisp')).toBe(true);
  });
});

describe('Vorrat am Morgen', () => {
  const stockOf = (day: Plan) => {
    const { stock } = start(day);
    return Object.fromEntries(day.ingredients.map((kind) => [kind, stock.count(kind)]));
  };

  test('am Dienstag je 1 Portion vom Bekannten, das Neue fehlt', () => {
    expect(stockOf(TUESDAY)).toEqual({
      tomato: 1,
      cheese: 1,
      salami: 1,
      mushroom: 1,
      onion: 0,
      pepper: 0,
      bacon: 0,
    });
  });

  test('schon die erste Pizza am Dienstag führt zum Schneiden', () => {
    for (let seed = 1; seed <= 50; seed++) {
      const round = start(TUESDAY, seed);
      const { order } = round.accept()!.customer;
      expect(kindsOf(order).some((kind) => round.stock.count(kind) === 0)).toBe(true);
      expect(round.short).toBe(true);
    }
  });

  test.each([WEDNESDAY, THURSDAY, FRIDAY, SATURDAY, SUNDAY])(
    '$id beginnt mit 3 Portionen von allem, was es gibt',
    (day) => {
      expect(new Set(Object.values(stockOf(day)))).toEqual(new Set([3]));
    },
  );
});

describe('Besondere Gäste', () => {
  test('am Mittwoch bestellen etwa 8 von 10 kein Fleisch, Käse so oft wie sonst', () => {
    const orders = ordersOf(WEDNESDAY, 1000);
    const has = (...kinds: Ingredient[]) =>
      count(orders, (order) => kindsOf(order).some((kind) => kinds.includes(kind)));
    const meatless = 1000 - has('salami', 'bacon');
    expect(meatless).toBeGreaterThanOrEqual(750);
    expect(meatless).toBeLessThanOrEqual(850);
    expect(has('cheese')).toBeGreaterThan(750);
    expect(has('cheese')).toBeLessThan(850);
  });

  test('am Donnerstag wünschen etwa 6 von 10 kross, die anderen gleich oft zart und klassisch', () => {
    const orders = ordersOf(THURSDAY, 1000);
    const wishes = (wish: string) => count(orders, ({ stage }) => stage === wish);
    expect(wishes('crisp')).toBeGreaterThanOrEqual(550);
    expect(wishes('crisp')).toBeLessThanOrEqual(650);
    for (const other of ['light', 'classic']) {
      expect(wishes(other)).toBeGreaterThan(150);
      expect(wishes(other)).toBeLessThan(250);
    }
  });
});

describe('Tempo', () => {
  test.each([
    [TUESDAY, 20_000, 28_000],
    [WEDNESDAY, 16_000, 24_000],
    [FRIDAY, 11_000, 19_000],
    [SATURDAY, 10_000, 18_000],
  ])('$id', (day, min, max) => {
    const gaps = Array.from({ length: 20 }, (_, seed) => gapsOf(day, seed + 1)).flat();
    expect(gaps).toHaveLength(20 * (day.customers - 1));
    expect(Math.min(...gaps)).toBeGreaterThanOrEqual(min - 50);
    expect(Math.min(...gaps)).toBeLessThan(min + 1000);
    expect(Math.max(...gaps)).toBeLessThanOrEqual(max + 50);
    expect(Math.max(...gaps)).toBeGreaterThan(max - 1000);
  });

  test('verkaufte Pizzen ändern es am Arbeitstag nicht', () => {
    const second = (sold: number) => {
      const round = start(SATURDAY);
      round.sold = sold;
      let ms = 0;
      for (; round.queue.waiting.length < 2; ms += 50) round.advance(50);
      return ms;
    };
    expect(second(7)).toBe(second(0));
  });

  test('am Donnerstag kommen nach dem ersten Kunden drei Paare, etwa alle 34 Sekunden eins', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const gaps = gapsOf(THURSDAY, seed);
      expect(gaps).toHaveLength(6);
      gaps.forEach((gap, index) => {
        if (index % 2) expect(gap).toBeCloseTo(2000, -2);
        else expect(Math.abs(gap - (index ? 32_000 : 34_000))).toBeLessThanOrEqual(4050);
      });
      const round = start(THURSDAY, seed);
      run(round, 45_000, 50);
      expect(round.queue.waiting).toHaveLength(3);
    }
  });

  test('am Sonntag folgt auf zwei einzelne Kunden eine Gruppe von drei, und das zweimal', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const means = [16_000, 16_000, 2000, 2000, 29_000, 16_000, 16_000, 2000, 2000];
      const gaps = gapsOf(SUNDAY, seed);
      expect(gaps).toHaveLength(means.length);
      gaps.forEach((gap, index) => {
        const mean = means[index]!;
        expect(Math.abs(gap - mean)).toBeLessThanOrEqual(mean === 2000 ? 50 : 4050);
      });
    }
  });
});
