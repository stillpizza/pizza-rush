import { describe, expect, test } from 'vitest';
import type { Ingredient } from '../../src/core/ingredients';
import type { Order } from '../../src/core/order';
import { LOST_MS, Round } from '../../src/core/round';
import { dollars } from '../../src/texts';
import {
  bakeNext,
  finish,
  flying,
  giveDough,
  hang,
  rollOut,
  run,
  seeded,
  sliceThrough,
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
    sliceThrough(round, ['tomato', 'cheese', 'bacon']);
    expect(round.money).toBe(15);
  });

  test('was nicht auf der Pizza landet, kostet nichts', () => {
    const round = new Round(seeded());
    round.station = 'prep';
    sliceThrough(round, ['tomato', 'cheese']);
    round.flying = [flying('bacon')];
    run(round, 2000);
    expect(round.money).toBe(20);
  });

  test('überladen: der Boden und alle 9 Zutaten sind bezahlt', () => {
    const round = new Round(seeded());
    round.placeDough();
    rollOut(round.dough);
    round.dough.addSauce();
    sliceThrough(round, Array(9).fill('cheese'));
    expect(round.lost).toBe('overloaded');
    run(round, LOST_MS);
    expect(round.money).toBe(20 - 2 - 9);
  });

  test('Schimmel selbst kostet nichts', () => {
    const round = giveDough(new Round(seeded()));
    sliceThrough(round, ['tomato', 'cheese', 'bacon', 'mold']);
    expect(round.lost).toBe('spoiled');
    run(round, LOST_MS);
    expect(round.money).toBe(17);
  });

  test('Zutaten dürfen ins Minus führen, ein Boden nicht', () => {
    const round = giveDough(new Round(seeded()));
    hang(round);
    round.money = 0;
    sliceThrough(round, ['tomato']);
    expect(round.money).toBe(-1);
    expect(round.over).toBe(false);
    round.bake();
    round.money = 1;
    expect(round.placeDough()).toBe('broke');
    expect(round.dough.present).toBe(false);
    expect(round.money).toBe(1);
  });
});

describe('Verkauf', () => {
  test('perfekt: 10 $ und 3 $ Trinkgeld, und der Zettel ist weg', () => {
    const round = new Round(seeded());
    finish(round);
    expect(round.money).toBe(20);
    expect(round.collect()).toEqual({ price: 10, tip: 3, total: 13 });
    expect(round.money).toBe(33);
    expect(round.sold).toBe(1);
    expect(round.rail.tickets).toEqual([]);
    expect(round.ready).toEqual([]);
    expect(round.collect()).toBeNull();
  });

  test('drei Fehler und falsche Backstufe: 4 $', () => {
    const round = new Round(seeded());
    const toppings: Ingredient[] = ['tomato', 'cheese', 'cheese', 'bacon'];
    finish(round, { toppings, stage: 'light' });
    expect(round.collect()).toEqual({ price: 4, tip: 0, total: 4 });
    expect(round.money).toBe(24);
  });

  test('zu viele Fehler: 0 $, aber das Trinkgeld bleibt', () => {
    const round = new Round(seeded());
    const order: Order = {
      items: [
        { kind: 'tomato', count: 1 },
        { kind: 'cheese', count: 1 },
      ],
      stage: 'crisp',
    };
    finish(round, { order, toppings: Array<Ingredient>(5).fill('mushroom') });
    expect(round.collect()).toEqual({ price: 0, tip: 3, total: 3 });
  });

  test.each([
    [89, 13],
    [90, 11],
    [134, 11],
    [135, 10],
    [400, 10],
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
    round.station = 'prep';
    hang(round);
    const pizza = bakeNext(round)!;
    round.money = 1;
    run(round, 24_000);
    expect(round.over).toBe(false);
    expect(round.flying.length).toBeGreaterThan(0);
    round.takeOut(pizza.id);
    expect(round.over).toBe(true);
    const waited = round.queue.waiting[0]!.waitedMs;
    run(round, 3000);
    expect(round.flying).toEqual([]);
    expect(round.queue.waiting[0]!.waitedMs).toBe(waited);
  });

  test('eine Pizza zum Abholen hält das Spiel am Leben und kann es retten', () => {
    const round = new Round(seeded());
    round.money = -2;
    finish(round, { stage: 'light' });
    expect(round.over).toBe(false);
    round.collect();
    expect(round.money).toBe(8);
    expect(round.over).toBe(false);
  });

  test('bringt sie zu wenig, ist es nach dem Kassieren vorbei', () => {
    const round = new Round(seeded());
    round.money = -9;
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

  test.each([
    ['overloaded', Array(9).fill('cheese')],
    ['spoiled', ['mold']],
  ] as const)('nach „%s“ erst, wenn der Hinweis verschwunden ist', (lost, kinds) => {
    const round = giveDough(new Round(seeded()));
    round.money = 1;
    sliceThrough(round, kinds);
    expect(round.lost).toBe(lost);
    run(round, LOST_MS - 10);
    expect(round.over).toBe(false);
    round.advance(10);
    expect(round.over).toBe(true);
  });
});

test('Beträge haben ein echtes Minuszeichen und auf Wunsch ein Plus', () => {
  const plain = (text: string) => text.replace('\u00a0', ' ');
  expect(plain(dollars(20))).toBe('20 $');
  expect(plain(dollars(-1))).toBe('−1 $');
  expect(plain(dollars(13, true))).toBe('+13 $');
  expect(plain(dollars(-1, true))).toBe('−1 $');
});
