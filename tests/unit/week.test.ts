import { describe, expect, test } from 'vitest';
import { GARNISHES, INGREDIENTS, type Garnish, type Ingredient } from '../../src/core/ingredients';
import { createChoice, createExtras, createOrder, type Order } from '../../src/core/order';
import { STAGE_MS } from '../../src/core/oven';
import { ENDLESS, type Plan } from '../../src/core/plan';
import { Round } from '../../src/core/round';
import { DAYS } from '../../src/core/story';
import { bakeNext, giveDough, portions, run, seeded, sliceThrough } from './helpers';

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
  test('alle wünschen klassisch, 4 Stücke und kein Extra', () => {
    for (const { stage, pieces, garnishes } of ordersOf(MONDAY)) {
      expect([stage, pieces, garnishes]).toEqual(['classic', 4, []]);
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

  test('am Mittwoch wünschen alle klassisch und etwa 7 von 10 ein Extra', () => {
    const orders = ordersOf(WEDNESDAY, 1000);
    expect(count(orders, ({ stage }) => stage === 'classic')).toBe(1000);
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
    [TUESDAY, 26_000, 34_000],
    [WEDNESDAY, 23_000, 31_000],
    [FRIDAY, 18_000, 26_000],
    [SATURDAY, 16_000, 24_000],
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

  test('am Donnerstag kommen nach dem ersten Kunden drei Paare, etwa alle 48 Sekunden eins', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const gaps = gapsOf(THURSDAY, seed);
      expect(gaps).toHaveLength(6);
      gaps.forEach((gap, index) => {
        if (index % 2) expect(gap).toBeCloseTo(2000, -2);
        else expect(Math.abs(gap - (index ? 46_000 : 48_000))).toBeLessThanOrEqual(4050);
      });
      const round = start(THURSDAY, seed);
      run(round, 55_000, 50);
      expect(round.queue.waiting).toHaveLength(3);
    }
  });

  test('am Sonntag folgt auf zwei einzelne Kunden eine Gruppe von drei, und das zweimal', () => {
    for (let seed = 1; seed <= 20; seed++) {
      const means = [28_000, 28_000, 2000, 2000, 56_000, 28_000, 28_000, 2000, 2000];
      const gaps = gapsOf(SUNDAY, seed);
      expect(gaps).toHaveLength(means.length);
      gaps.forEach((gap, index) => {
        const mean = means[index]!;
        expect(Math.abs(gap - mean)).toBeLessThanOrEqual(mean === 2000 ? 50 : 4050);
      });
    }
  });
});
