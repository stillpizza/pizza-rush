import { describe, expect, test } from 'vitest';
import { Dough, doughStage, type DoughStage } from '../../src/core/dough';
import { Round } from '../../src/core/round';
import { giveBase } from './helpers';

function rolled(taps: number): Dough {
  const dough = new Dough();
  dough.place();
  for (let i = 0; i < taps; i++) dough.tap();
  return dough;
}

describe('Teigballen ablegen', () => {
  test('geht nur, wenn der Bereich leer ist', () => {
    const dough = new Dough();
    dough.tap();
    expect(dough.taps).toBeNull();
    expect(dough.place()).toBe(true);
    expect(dough.taps).toBe(0);
    dough.tap();
    expect(dough.place()).toBe(false);
    expect(dough.taps).toBe(1);
  });
});

describe('Teig ausrollen', () => {
  test.each<[number, DoughStage, boolean]>([
    [0, 'ball', false],
    [2, 'ball', false],
    [3, 'half', false],
    [5, 'half', false],
    [6, 'full', true],
    [9, 'full', true],
  ])('nach %i Tipps: %s, fertig: %s', (taps, stage, ready) => {
    const dough = rolled(taps);
    expect(doughStage(dough.taps!)).toBe(stage);
    expect(dough.ready).toBe(ready);
    expect(dough.take()).toBe(ready);
    expect(dough.taps === null).toBe(ready);
  });
});

describe('Boden auf die Spalten legen', () => {
  test('macht den Ausrollbereich frei', () => {
    const round = giveBase(new Round(Math.random));
    expect(round.hasBase).toBe(true);
    expect(round.base).toBe(1);
    expect(round.toppings).toEqual([]);
    expect(round.dough.taps).toBeNull();
  });

  test('geht nicht mit halb ausgerolltem Teig', () => {
    const round = new Round(Math.random);
    round.dough.place();
    for (let i = 0; i < 5; i++) round.dough.tap();
    expect(round.placeBase(0)).toBe(false);
    expect(round.hasBase).toBe(false);
    expect(round.dough.taps).toBe(5);
  });

  test('geht nicht, wenn dort schon eine Pizza liegt', () => {
    const round = giveBase(new Round(Math.random));
    round.toppings = ['cheese'];
    round.dough.place();
    for (let i = 0; i < 6; i++) round.dough.tap();
    expect(round.placeBase(0)).toBe(false);
    expect(round.base).toBe(1);
    expect(round.toppings).toEqual(['cheese']);
    expect(round.dough.ready).toBe(true);
  });
});
