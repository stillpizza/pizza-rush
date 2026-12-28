import { describe, expect, test } from 'vitest';
import { STAGE_MS } from '../../src/core/oven';
import { MAX_TOPPINGS, Round } from '../../src/core/round';
import {
  addToppings,
  allBut,
  bakeNext,
  fill,
  giveDough,
  hang,
  orderOf,
  portions,
  rollOut,
  seeded,
} from './helpers';

test('beginnt am Tresen ohne Teig, Zettel und Pizza im Ofen', () => {
  const round = new Round(Math.random);
  expect(round.station).toBe('counter');
  expect(round.cutting).toBe(false);
  expect(round.rail.tickets).toEqual([]);
  expect(round.dough.present).toBe(false);
  expect(round.oven.pizzas).toEqual([]);
  expect(round.toppings).toEqual([]);
});

describe('Belegen aus den Schalen', () => {
  test('eine Portion wandert auf den fertigen Boden', () => {
    const round = giveDough(new Round(seeded()));
    expect(round.addTopping('tomato')).toBe('placed');
    expect(round.toppings).toEqual(['tomato']);
    expect(portions(round)).toEqual(allBut(4, { tomato: 3 }));
  });

  test.each([
    ['ohne Teig', null],
    ['auf einem Ballen', 0],
    ['auf halb ausgerolltem Teig', 2],
    ['ohne Sauce', 3],
  ])('%s bleibt sie in der Schale', (_name, taps) => {
    const round = new Round(seeded());
    if (taps !== null) {
      round.dough.place();
      rollOut(round.dough, taps);
    }
    expect(round.addTopping('tomato')).toBe('noBase');
    expect(round.toppings).toEqual([]);
    expect(portions(round).tomato).toBe(4);
    expect(round.money).toBe(20);
  });

  test('aus einer leeren Schale kommt nichts', () => {
    const round = giveDough(new Round(seeded()));
    fill(round, { cheese: 0 });
    expect(round.addTopping('cheese')).toBe('empty');
    expect(round.toppings).toEqual([]);
    expect(round.money).toBe(20);
  });

  test('nach 8 Portionen ist die Pizza voll und bleibt, wie sie ist', () => {
    const round = giveDough(new Round(seeded()));
    addToppings(round, Array(MAX_TOPPINGS).fill('cheese'));
    const { money } = round;
    expect(round.addTopping('bacon')).toBe('full');
    expect(round.toppings).toEqual(Array(8).fill('cheese'));
    expect(portions(round).bacon).toBe(4);
    expect(round.money).toBe(money);
    expect(round.dough.ready).toBe(true);
  });

  test('der Teig bleibt beim Schneiden und auf anderen Stationen liegen', () => {
    const round = giveDough(new Round(seeded()));
    round.addTopping('tomato');
    round.startCutting();
    round.advance(10);
    round.goTo('oven');
    round.goTo('prep');
    expect(round.dough.ready).toBe(true);
    expect(round.toppings).toEqual(['tomato']);
  });
});

describe('Auswahl für die Pizza', () => {
  const [CHEESE_AND_SALAMI, PEPPER_AND_ONION] = [
    orderOf(['cheese', 1], ['salami', 2]),
    orderOf(['pepper', 1], ['onion', 1]),
  ];

  test('mit der Sauce steht alles Bestellte bereit, vorher nichts', () => {
    const round = new Round(seeded());
    hang(round, CHEESE_AND_SALAMI);
    round.dough.place();
    rollOut(round.dough);
    round.advance(10);
    expect(round.assigned).toBeNull();
    expect(round.choice).toEqual([]);
    round.dough.addSauce();
    round.advance(10);
    expect(round.assigned).toBe(round.current);
    expect(round.choice).toHaveLength(4);
    expect(round.choice).toEqual(expect.arrayContaining(['cheese', 'salami']));
  });

  test('ohne Bestellung wartet der Boden auf die nächste', () => {
    const round = giveDough(new Round(seeded()));
    round.advance(10);
    expect(round.assigned).toBeNull();
    const ticket = hang(round, PEPPER_AND_ONION);
    round.advance(10);
    expect(round.assigned).toBe(ticket);
    expect(round.choice).toEqual(expect.arrayContaining(['pepper', 'onion']));
  });

  test('sie bleibt beim Schneiden, auf anderen Stationen und nach neuen Bestellungen gleich', () => {
    const round = giveDough(new Round(seeded()));
    hang(round, CHEESE_AND_SALAMI);
    round.advance(10);
    const { choice } = round;
    round.startCutting();
    hang(round, PEPPER_AND_ONION);
    round.advance(10);
    round.goTo('oven');
    round.advance(10);
    round.goTo('prep');
    round.advance(10);
    expect(round.choice).toBe(choice);
  });

  test('für die nächste Pizza richtet sie sich nach der nächsten Bestellung', () => {
    const round = giveDough(new Round(seeded()));
    hang(round, CHEESE_AND_SALAMI);
    const second = hang(round, PEPPER_AND_ONION);
    round.advance(10);
    round.toppings = ['cheese'];
    round.bake();
    expect(round.assigned).toBeNull();
    giveDough(round);
    round.advance(10);
    expect(round.assigned).toBe(second);
    expect(round.choice).toEqual(expect.arrayContaining(['pepper', 'onion']));
  });
});

describe('In den Ofen', () => {
  test('bringt die Pizza mit ihren Zutaten hinein', () => {
    const round = giveDough(new Round(seeded()));
    round.goTo('prep');
    hang(round);
    round.toppings = ['tomato', 'cheese', 'bacon'];
    expect(round.bakeState).toBe('ready');
    expect(round.bake()).toMatchObject({
      slot: 0,
      toppings: ['tomato', 'cheese', 'bacon'],
      bakedMs: 0,
    });
    expect(round.toppings).toEqual([]);
    expect(round.dough.present).toBe(false);
    expect(round.station).toBe('prep');
  });

  test('tut nichts ohne Teig oder ohne Zutaten', () => {
    const round = new Round(seeded());
    hang(round);
    expect(round.bakeState).toBe('empty');
    expect(round.bake()).toBeNull();
    giveDough(round);
    expect(round.bakeState).toBe('empty');
    expect(round.bake()).toBeNull();
    expect(round.dough.ready).toBe(true);
    expect(round.oven.pizzas).toEqual([]);
  });

  test('bei vollem Ofen bleibt die vierte liegen, bis ein Platz frei wird', () => {
    const round = new Round(seeded());
    for (let i = 0; i < 4; i++) hang(round);
    const pizzas = [bakeNext(round), bakeNext(round), bakeNext(round)];
    expect(bakeNext(round, ['tomato'])).toBeNull();
    expect(round.dough.ready).toBe(true);
    expect(round.toppings).toEqual(['tomato']);
    round.addTopping('cheese');
    pizzas[1]!.bakedMs = STAGE_MS;
    round.takeOut(pizzas[1]!.id);
    expect(round.bake()).toMatchObject({ slot: 1, toppings: ['tomato', 'cheese'] });
  });
});
