import { describe, expect, test } from 'vitest';
import { Dough, type DoughStage } from '../../src/core/dough';
import { rollOut } from './helpers';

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
    [1, 'ball'],
    [2, 'half'],
    [3, 'full'],
    [5, 'full'],
  ])('nach %i Tipps: %s', (taps, stage) => {
    const dough = rolled(taps);
    expect(dough.stage).toBe(stage);
    expect(dough.taps).toBe(Math.min(3, taps));
    expect(dough.take()).toBe(false);
  });
});

describe('Tomatensauce', () => {
  test('macht den ausgerollten Teig sofort fertig', () => {
    const dough = rolled(3);
    expect(dough.addSauce()).toBe(true);
    expect(dough.addSauce()).toBe(false);
    expect(dough.sauced).toBe(true);
    expect(dough.take()).toBe(true);
    expect(dough.present).toBe(false);
  });

  test.each([0, 1, 2])('nicht auf Teig mit %i Tipps', (taps) => {
    const dough = rolled(taps);
    expect(dough.addSauce()).toBe(false);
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
