import { describe, expect, test } from 'vitest';
import { CircleCounter } from '../../src/core/circles';
import { circle } from './helpers';

const draw = (counter: CircleCounter, circles: number, radius?: number, start?: number) =>
  circle((dx, dy) => counter.move(dx, dy), circles, radius, start);

describe('Kreise zählen', () => {
  test.each([
    [1.5, 30, 0],
    [-1.5, 30, 0],
    [1.5, 10, 2],
    [-1.5, 80, 5],
  ])('%d Kreise mit Radius %d', (circles, radius, start) => {
    const counter = new CircleCounter(3);
    draw(counter, circles, radius, start);
    expect(counter.total).toBeCloseTo(1.5, 6);
    expect(counter.done).toBe(false);
  });

  test('wächst fließend und endet bei der nötigen Zahl', () => {
    const counter = new CircleCounter(2);
    let before = 0;
    circle((dx, dy) => {
      counter.move(dx, dy);
      expect(counter.total).toBeGreaterThanOrEqual(before);
      expect(counter.total - before).toBeLessThan(0.1);
      before = counter.total;
    }, 5);
    expect(counter.total).toBe(2);
    expect(counter.done).toBe(true);
    counter.lift();
    expect(counter.total).toBe(2);
  });

  test('bleibt beim Absetzen erhalten, auch mit Richtungswechsel danach', () => {
    const counter = new CircleCounter(3);
    draw(counter, 1);
    counter.lift();
    expect(counter.total).toBeCloseTo(1, 6);
    draw(counter, -1, 30, 3);
    expect(counter.total).toBeCloseTo(2, 6);
  });

  test('ein vollendeter Kreis bleibt, auch wenn ein kurzer Bogen ihn schließt', () => {
    const counter = new CircleCounter(3);
    draw(counter, 0.8);
    counter.lift();
    draw(counter, 0.3);
    expect(counter.total).toBeCloseTo(1.1, 6);
    counter.lift();
    expect(counter.total).toBeGreaterThanOrEqual(1);
  });

  test('ein Richtungswechsel ohne Absetzen nimmt nichts weg', () => {
    const counter = new CircleCounter(5);
    draw(counter, 1);
    draw(counter, -1);
    expect(counter.total).toBeCloseTo(2, 6);
  });

  test('ein zitternder Finger zählt nicht doppelt', () => {
    const counter = new CircleCounter(3);
    const at = (turns: number) =>
      counter.move(30 * Math.cos(turns * 2 * Math.PI), 30 * Math.sin(turns * 2 * Math.PI));
    for (let i = 0; i <= 100; i++) {
      at(i / 100);
      at(i / 100 - 0.02);
    }
    expect(counter.total).toBeGreaterThan(0.95);
    expect(counter.total).toBeLessThan(1.03);
  });
});

describe('Kein Kreis', () => {
  test.each([
    ['durch die Mitte', 0],
    ['knapp daneben', 5],
    ['am Rand', 20],
  ])('fünfmal hin und her wischen %s', (_name, offset) => {
    const counter = new CircleCounter(2);
    for (let i = 0; i < 5; i++) {
      for (let x = -40; x <= 40; x += 4) counter.move(x, offset);
      for (let x = 40; x >= -40; x -= 4) counter.move(x, offset);
    }
    counter.lift();
    expect(counter.total).toBe(0);
  });

  test('antippen', () => {
    const counter = new CircleCounter(2);
    for (let i = 0; i < 20; i++) {
      counter.move(10 + (i % 3), i % 5);
      counter.lift();
    }
    expect(counter.total).toBe(0);
  });
});
