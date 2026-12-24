import { describe, expect, test } from 'vitest';
import type { Ingredient } from '../../src/core/ingredients';
import type { Order } from '../../src/core/order';
import { STAGE_MS, STAGES, type Stage } from '../../src/core/oven';
import { LOST_MS, Round } from '../../src/core/round';
import { euro } from '../../src/texts';
import { bakeNext, flying, giveDough, rollOut, run, seeded, sliceThrough } from './helpers';

const TWO_TOMATOES_ONE_CHEESE: Order = {
  items: [
    { kind: 'tomato', count: 2 },
    { kind: 'cheese', count: 1 },
  ],
  stage: 'done',
};

/** Backt eine Pizza zu dieser Bestellung bis zur Stufe, ohne dass sie etwas kostet, und fertigt sie ab. */
function serve(round: Round, order: Order, toppings: readonly Ingredient[], stage: Stage) {
  round.order = order;
  const pizza = bakeNext(round, toppings)!;
  pizza.bakedMs = STAGES.indexOf(stage) * STAGE_MS;
  return round.serve(pizza.id);
}

describe('Kosten', () => {
  test('das Konto beginnt mit 20 €, ein Boden kostet 2 €, jede Zutat 1 €', () => {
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
    round.money = 0;
    sliceThrough(round, ['tomato']);
    expect(round.money).toBe(-1);
    expect(round.over).toBe(false);
    round.shovel();
    round.money = 1;
    expect(round.placeDough()).toBe('broke');
    expect(round.dough.present).toBe(false);
    expect(round.money).toBe(1);
  });
});

describe('Verkauf', () => {
  test('perfekt: 10 € und 3 € Trinkgeld', () => {
    const round = new Round(seeded());
    expect(
      serve(round, TWO_TOMATOES_ONE_CHEESE, ['tomato', 'cheese', 'tomato'], 'done'),
    ).toMatchObject({ sold: true, price: 10, tip: 3 });
    expect(round.money).toBe(33);
    expect(round.sold).toBe(1);
  });

  test('drei Fehler und falsche Backstufe: 4 €', () => {
    const round = new Round(seeded());
    const toppings: Ingredient[] = ['tomato', 'cheese', 'cheese', 'bacon'];
    expect(serve(round, TWO_TOMATOES_ONE_CHEESE, toppings, 'half')).toMatchObject({
      price: 4,
      tip: 0,
    });
    expect(round.money).toBe(24);
  });

  test('zu viele Fehler: 0 €, aber das Trinkgeld bleibt', () => {
    const round = new Round(seeded());
    const order: Order = {
      items: [
        { kind: 'tomato', count: 1 },
        { kind: 'cheese', count: 1 },
      ],
      stage: 'browned',
    };
    expect(serve(round, order, Array(5).fill('mushroom'), 'browned')).toMatchObject({
      price: 0,
      tip: 3,
    });
    expect(round.money).toBe(23);
  });

  test.each<Stage>(['raw', 'burnt'])('gescheitert bringt nichts: %s', (stage) => {
    const round = new Round(seeded());
    expect(
      serve(round, TWO_TOMATOES_ONE_CHEESE, ['tomato', 'cheese', 'tomato'], stage),
    ).toMatchObject({ sold: false, price: 0, tip: 0 });
    expect(round.money).toBe(20);
    expect(round.sold).toBe(0);
  });

  test('eine Pizza lässt sich nur einmal verkaufen', () => {
    const round = new Round(seeded());
    const pizza = bakeNext(round)!;
    round.serve(pizza.id);
    expect(round.serve(pizza.id)).toBeNull();
  });
});

describe('Spielende', () => {
  test('erst wenn die letzte Pizza abgefertigt ist, dann fliegt nichts mehr', () => {
    const round = new Round(seeded());
    const pizza = bakeNext(round)!;
    round.money = 1;
    run(round, 3000);
    expect(round.over).toBe(false);
    expect(round.flying.length).toBeGreaterThan(0);
    round.serve(pizza.id);
    expect(round.over).toBe(true);
    run(round, 3000);
    expect(round.flying).toEqual([]);
  });

  test('ein Verkauf rettet das Spiel', () => {
    const round = new Round(seeded());
    round.money = -2;
    serve(round, TWO_TOMATOES_ONE_CHEESE, ['tomato', 'cheese', 'tomato'], 'half');
    expect(round.money).toBe(8);
    expect(round.over).toBe(false);
  });

  test('mit 2 € oder einem Teig im Ausrollbereich geht es weiter', () => {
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
  expect(plain(euro(20))).toBe('20 €');
  expect(plain(euro(-1))).toBe('−1 €');
  expect(plain(euro(13, true))).toBe('+13 €');
  expect(plain(euro(-1, true))).toBe('−1 €');
});
