import { describe, expect, test } from 'vitest';
import { PATIENCE_MS } from '../../src/core/customers';
import type { Ingredient } from '../../src/core/ingredients';
import { DOUGH_COST, GARNISH_COST, TOPPING_COST } from '../../src/core/money';
import type { Order } from '../../src/core/order';
import { Round } from '../../src/core/round';
import { dollars } from '../../src/texts';
import {
  addToppings,
  bakeNext,
  finish,
  giveDough,
  hang,
  rollOut,
  run,
  seeded,
  sliceThrough,
  takeOut,
  TWO_TOMATOES_ONE_CHEESE,
} from './helpers';

describe('Kosten', () => {
  test('das Konto beginnt mit 20 $, ein Boden kostet 2 $, jede Zutat 1 $', () => {
    const round = new Round(seeded());
    expect(round.money).toBe(20);
    expect(round.placeDough()).toBe('placed');
    expect(round.money).toBe(18);
    expect(round.placeDough()).toBe('occupied');
    expect(round.money).toBe(18);
    rollOut(round.dough);
    round.dough.addSauce();
    expect(round.money).toBe(18);
    addToppings(round, ['tomato', 'cheese', 'bacon']);
    expect(round.money).toBe(15);
  });

  test('was in der Schale liegen bleibt, kostet nichts', () => {
    const round = new Round(seeded());
    round.startCutting();
    sliceThrough(round, ['tomato', 'cheese']);
    round.addTopping('tomato');
    expect(round.money).toBe(20);
  });

  test('Zutaten dürfen ins Minus führen, ein Boden nicht', () => {
    const round = giveDough(new Round(seeded()));
    hang(round);
    round.money = 0;
    round.addTopping('tomato');
    expect(round.money).toBe(-1);
    expect(round.over).toBe(false);
    round.bake();
    round.money = 1;
    expect(round.placeDough()).toBe('broke');
    expect(round.dough.present).toBe(false);
    expect(round.money).toBe(1);
  });
});

const WITH_BASIL: Order = { ...TWO_TOMATOES_ONE_CHEESE, garnishes: ['basil'] };

describe('Verkauf', () => {
  test('perfekt: 8 $ und 3 $ Trinkgeld, und der Zettel ist weg', () => {
    const round = new Round(seeded());
    finish(round);
    expect(round.money).toBe(20);
    expect(round.collect()).toEqual({ price: 8, tip: 3, total: 11 });
    expect(round.money).toBe(31);
    expect(round.sold).toBe(1);
    expect(round.rail.tickets).toEqual([]);
    expect(round.ready).toEqual([]);
    expect(round.collect()).toBeNull();
  });

  test('drei falsche Portionen und falsche Backstufe: nichts', () => {
    const round = new Round(seeded());
    const toppings: Ingredient[] = ['tomato', 'cheese', 'cheese', 'bacon'];
    finish(round, { toppings, stage: 'light' });
    expect(round.collect()).toEqual({ price: 0, tip: 0, total: 0 });
    expect(round.money).toBe(20);
  });

  test('zu viele Fehler: 0 $ und trotz richtiger Backstufe kein Trinkgeld', () => {
    const round = new Round(seeded());
    const order: Order = {
      items: [
        { kind: 'tomato', count: 1 },
        { kind: 'cheese', count: 1 },
      ],
      stage: 'crisp',
      pieces: 4,
      garnishes: [],
    };
    finish(round, { order, toppings: Array<Ingredient>(5).fill('mushroom') });
    expect(round.collect()).toEqual({ price: 0, tip: 0, total: 0 });
  });

  test('nur die Backstufe falsch: 7 $ statt 11 $', () => {
    const round = new Round(seeded());
    finish(round, { stage: 'light' });
    expect(round.collect()).toEqual({ price: 6, tip: 1, total: 7 });
  });

  test('mit zwei Fehlern gibt es noch 1 $ Trinkgeld, mit drei keins', () => {
    const round = new Round(seeded());
    finish(round, { order: WITH_BASIL, garnishes: [], cuts: 0 });
    expect(round.collect()).toEqual({ price: 5, tip: 1, total: 6 });
    const toppings: Ingredient[] = ['tomato', 'cheese'];
    finish(round, { order: WITH_BASIL, garnishes: [], cuts: 0, toppings });
    expect(round.collect()).toEqual({ price: 3, tip: 0, total: 3 });
  });

  test.each([
    ['ohne Extra', TWO_TOMATOES_ONE_CHEESE],
    ['mit zwei Extras', { ...WITH_BASIL, garnishes: ['rocket', 'garlic-oil'] } satisfies Order],
  ])('%s: ein Fehler lässt 2 $ Gewinn, zwei lassen nichts, drei machen Verlust', (_, order) => {
    const portions = order.items.reduce((sum, { count }) => sum + count, 0);
    const cost = DOUGH_COST + TOPPING_COST * portions + GARNISH_COST * order.garnishes.length;
    const profit = (slips: { stage?: 'light'; cuts?: number; late?: boolean }) => {
      const round = new Round(seeded());
      const { late, ...rest } = slips;
      const { ticket } = finish(round, { order, ...rest });
      if (late) ticket.customer.waitedMs = PATIENCE_MS;
      return round.collect()!.total - cost;
    };
    expect(profit({})).toBe(6);
    expect(profit({ stage: 'light' })).toBe(2);
    expect(profit({ stage: 'light', cuts: 0 })).toBe(0);
    expect(profit({ stage: 'light', cuts: 0, late: true })).toBe(-3);
  });

  test('ein bestelltes Extra kostet 1 $ und bringt 1 $', () => {
    const round = new Round(seeded());
    finish(round, { order: WITH_BASIL });
    expect(round.money).toBe(19);
    expect(round.collect()).toEqual({ price: 9, tip: 3, total: 12 });
  });

  test('zwei bestellte Extras bringen zusammen 13 $', () => {
    const round = new Round(seeded());
    finish(round, { order: { ...WITH_BASIL, garnishes: ['rocket', 'garlic-oil'] } });
    expect(round.money).toBe(18);
    expect(round.collect()).toEqual({ price: 10, tip: 3, total: 13 });
  });

  test('ein fehlendes oder falsches Extra kostet je 2 $ und Trinkgeld', () => {
    const round = new Round(seeded());
    finish(round, { order: WITH_BASIL, garnishes: [] });
    expect(round.collect()!.total).toBe(8);
    finish(round, { order: WITH_BASIL, garnishes: ['rocket'] });
    expect(round.collect()!.total).toBe(6);
    finish(round, { garnishes: ['rocket'] });
    expect(round.collect()!.total).toBe(7);
  });

  test.each([0, 1, 3])('mit %i von 4 Schnitten zahlt der Kunde 4 $ weniger', (cuts) => {
    const round = new Round(seeded());
    finish(round, { order: { ...TWO_TOMATOES_ONE_CHEESE, pieces: 8 }, cuts });
    expect(round.collect()).toEqual({ price: 6, tip: 1, total: 7 });
  });

  test.each([
    [89, 11],
    [90, 7],
    [135, 7],
    [400, 7],
  ])('nach %i Sekunden zahlt der Kunde für eine perfekte Pizza %i $', (seconds, total) => {
    const round = new Round(seeded());
    const { ticket } = finish(round);
    ticket.customer.waitedMs = seconds * 1000;
    // Schon vor dem Kassieren steht der richtige Betrag auf dem Knopf.
    expect(round.billOf(round.ready[0]!).total).toBe(total);
    expect(round.collect()!.total).toBe(total);
  });

  test('von zwei Pizzen zuerst die, die länger bereitsteht', () => {
    const round = new Round(seeded());
    const first = finish(round).ticket;
    const second = finish(round).ticket;
    expect(round.ready.map((pizza) => pizza.ticket)).toEqual([first, second]);
    round.collect();
    expect(round.ready.map((pizza) => pizza.ticket)).toEqual([second]);
    expect(round.rail.tickets).toEqual([second]);
  });

  test('Annehmen lässt die Pizza zum Abholen stehen', () => {
    const round = new Round(seeded());
    const { ticket } = finish(round);
    expect(round.accept()).not.toBeNull();
    expect(round.ready.map((pizza) => pizza.ticket)).toEqual([ticket]);
    expect(round.money).toBe(20);
  });

  test('eine verbrannte Pizza bringt nichts, und der Zettel bleibt', () => {
    const round = new Round(seeded());
    const { ticket, result } = finish(round, { stage: 'burnt' });
    expect(result).toBe('burnt');
    expect(round.collect()).toBeNull();
    expect(round.money).toBe(20);
    expect(round.sold).toBe(0);
    expect(round.rail.tickets).toEqual([ticket]);
  });
});

describe('Spielende', () => {
  test('erst wenn die letzte Pizza weggeworfen ist, dann steht alles still', () => {
    const round = new Round(seeded());
    round.startCutting();
    hang(round);
    const pizza = bakeNext(round)!;
    round.money = 1;
    run(round, 24_000);
    expect(round.over).toBe(false);
    expect(round.flying.length).toBeGreaterThan(0);
    round.takeOut(pizza.id);
    expect(round.over).toBe(true);
    const waited = round.queue.waiting[0]!.waitedMs;
    const flying = structuredClone(round.flying);
    run(round, 3000);
    expect(round.flying).toEqual(flying);
    expect(round.queue.waiting[0]!.waitedMs).toBe(waited);
  });

  test('eine Pizza zum Abholen hält das Spiel am Leben und kann es retten', () => {
    const round = new Round(seeded());
    round.money = -2;
    finish(round, { stage: 'light' });
    expect(round.over).toBe(false);
    round.collect();
    expect(round.money).toBe(5);
    expect(round.over).toBe(false);
  });

  test('auch eine Pizza an der Station Anrichten hält es am Leben', () => {
    const round = new Round(seeded());
    round.money = -2;
    takeOut(round);
    expect(round.over).toBe(false);
    round.scatter('basil');
    expect(round.money).toBe(-3);
    round.pack();
    expect(round.over).toBe(false);
  });

  test('bringt sie zu wenig, ist es nach dem Kassieren vorbei', () => {
    const round = new Round(seeded());
    round.money = -6;
    finish(round, { stage: 'light' });
    round.collect();
    expect(round.money).toBe(1);
    expect(round.over).toBe(true);
  });

  test('mit 2 $ oder einem Teig im Ausrollbereich geht es weiter', () => {
    const round = new Round(seeded());
    round.money = 2;
    expect(round.over).toBe(false);
    round.placeDough();
    expect(round.money).toBe(0);
    expect(round.over).toBe(false);
  });
});

test('Beträge haben ein echtes Minuszeichen und auf Wunsch ein Plus', () => {
  const plain = (text: string) => text.replace('\u00a0', ' ');
  expect(plain(dollars(20))).toBe('20 $');
  expect(plain(dollars(-1))).toBe('−1 $');
  expect(plain(dollars(13, true))).toBe('+13 $');
  expect(plain(dollars(-1, true))).toBe('−1 $');
});
