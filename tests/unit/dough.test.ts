import { describe, expect, test } from 'vitest';
import { Dough, type DoughStage } from '../../src/core/dough';
import { Round } from '../../src/core/round';
import { giveBase, rollOut, spreadSauce } from './helpers';

function rolled(circles: number): Dough {
  const dough = new Dough();
  dough.place();
  rollOut(dough, circles);
  return dough;
}

describe('Teigballen ablegen', () => {
  test('geht nur, wenn der Bereich leer ist', () => {
    const dough = new Dough();
    rollOut(dough);
    expect(dough.present).toBe(false);
    expect(dough.place()).toBe(true);
    expect(dough.rolled).toBe(0);
    rollOut(dough, 1.2);
    expect(dough.place()).toBe(false);
    expect(dough.rolled).toBeCloseTo(1.2, 6);
  });
});

describe('Teig ausrollen', () => {
  test.each<[number, DoughStage]>([
    [0.51, 'ball'],
    [0.98, 'ball'],
    [1.01, 'half'],
    [1.98, 'half'],
    [2.01, 'full'],
    [4, 'full'],
  ])('nach %d Kreisen: %s', (circles, stage) => {
    const dough = rolled(circles);
    expect(dough.stage).toBe(stage);
    expect(dough.rolled).toBeCloseTo(Math.min(2, circles), 6);
    expect(dough.take()).toBe(false);
  });
});

describe('Tomatensauce', () => {
  test('mehr mit jedem Kreis, nach dem dritten ist es genug', () => {
    const dough = rolled(2.01);
    spreadSauce(dough, 1);
    expect(dough.sauce).toBeCloseTo(1, 6);
    spreadSauce(dough, 1);
    expect(dough.sauce).toBeCloseTo(2, 6);
    expect(dough.ready).toBe(false);
    expect(dough.take()).toBe(false);
    spreadSauce(dough, 1.01);
    expect(dough.sauce).toBe(3);
    expect(dough.take()).toBe(true);
    expect(dough.present).toBe(false);
  });

  test.each([0, 0.6, 1.5])('nicht auf Teig mit %d Kreisen', (circles) => {
    const dough = rolled(circles);
    spreadSauce(dough);
    expect(dough.sauce).toBe(0);
    expect(dough.rolled).toBeCloseTo(circles, 6);
  });

  test('nicht ohne Teig, und der nächste Ballen beginnt von vorn', () => {
    const dough = new Dough();
    spreadSauce(dough);
    expect(dough.sauce).toBe(0);
    dough.place();
    rollOut(dough);
    spreadSauce(dough);
    dough.take();
    dough.place();
    expect([dough.rolled, dough.sauce, dough.stage]).toEqual([0, 0, 'ball']);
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

  test('geht nicht mit zu wenig Sauce', () => {
    const round = new Round(Math.random);
    round.dough.place();
    rollOut(round.dough);
    spreadSauce(round.dough, 2);
    expect(round.placeBase(0)).toBe(false);
    expect(round.hasBase).toBe(false);
    expect(round.dough.present).toBe(true);
  });

  test('geht nicht, wenn dort schon eine Pizza liegt', () => {
    const round = giveBase(new Round(Math.random));
    round.toppings = ['cheese'];
    round.dough.place();
    rollOut(round.dough);
    spreadSauce(round.dough);
    expect(round.placeBase(0)).toBe(false);
    expect(round.base).toBe(1);
    expect(round.toppings).toEqual(['cheese']);
    expect(round.dough.ready).toBe(true);
  });
});
