import { describe, expect, test } from 'vitest';
import { Dough, type DoughStage } from '../../src/core/dough';
import { Round } from '../../src/core/round';
import { giveBase, rollOut } from './helpers';

function rolled(taps: number): Dough {
  const dough = new Dough();
  dough.place();
  rollOut(dough, taps);
  return dough;
}

describe('Teigballen ablegen', () => {
  test('geht nur, wenn der Bereich leer ist', () => {
    const dough = new Dough();
    dough.tap();
    expect(dough.present).toBe(false);
    expect(dough.place()).toBe(true);
    expect(dough.taps).toBe(0);
    dough.tap();
    expect(dough.place()).toBe(false);
    expect(dough.taps).toBe(1);
  });
});

describe('Teig ausrollen', () => {
  test.each<[number, DoughStage]>([
    [0, 'ball'],
    [2, 'ball'],
    [3, 'half'],
    [5, 'half'],
    [6, 'full'],
    [9, 'full'],
  ])('nach %i Tipps: %s', (taps, stage) => {
    const dough = rolled(taps);
    expect(dough.stage).toBe(stage);
    expect(dough.taps).toBe(Math.min(6, taps));
    expect(dough.take()).toBe(false);
  });
});

describe('Tomatensauce', () => {
  test('macht den ausgerollten Teig sofort fertig', () => {
    const dough = rolled(6);
    dough.addSauce();
    expect(dough.sauced).toBe(true);
    expect(dough.take()).toBe(true);
    expect(dough.present).toBe(false);
  });

  test.each([0, 2, 3, 5])('nicht auf Teig mit %i Tipps', (taps) => {
    const dough = rolled(taps);
    dough.addSauce();
    expect(dough.sauced).toBe(false);
    expect(dough.taps).toBe(taps);
  });

  test('nicht ohne Teig, und der nächste Ballen beginnt von vorn', () => {
    const dough = new Dough();
    dough.addSauce();
    expect(dough.sauced).toBe(false);
    dough.place();
    rollOut(dough);
    dough.addSauce();
    dough.take();
    dough.addSauce();
    dough.place();
    expect([dough.taps, dough.sauced, dough.stage]).toEqual([0, false, 'ball']);
  });
});

describe('Boden auf die Spalten legen', () => {
  test('macht den Ausrollbereich frei', () => {
    const round = giveBase(new Round(Math.random));
    expect(round.hasBase).toBe(true);
    expect(round.base).toBe(1);
    expect(round.toppings).toEqual([]);
    expect(round.dough.present).toBe(false);
  });

  test('geht nicht ohne Sauce', () => {
    const round = new Round(Math.random);
    round.dough.place();
    rollOut(round.dough);
    expect(round.placeBase(0)).toBe(false);
    expect(round.hasBase).toBe(false);
    expect(round.dough.present).toBe(true);
  });

  test('geht nicht, wenn dort schon eine Pizza liegt', () => {
    const round = giveBase(new Round(Math.random));
    round.toppings = ['cheese'];
    round.dough.place();
    rollOut(round.dough);
    round.dough.addSauce();
    expect(round.placeBase(0)).toBe(false);
    expect(round.base).toBe(1);
    expect(round.toppings).toEqual(['cheese']);
    expect(round.dough.ready).toBe(true);
  });
});
