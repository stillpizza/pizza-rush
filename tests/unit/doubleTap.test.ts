import { describe, expect, test } from 'vitest';
import { DoubleTap, Press } from '../../src/core/doubleTap';

describe('Doppeltipp', () => {
  test('zwei Tipps innerhalb von 0,4 Sekunden auf dasselbe Ziel', () => {
    const taps = new DoubleTap<string>();
    expect(taps.tap('Dose', 1000)).toBe(false);
    expect(taps.tap('Dose', 1400)).toBe(true);
  });

  test('nicht bei mehr Abstand oder zwei verschiedenen Zielen', () => {
    const taps = new DoubleTap<string>();
    taps.tap('Dose', 1000);
    expect(taps.tap('Dose', 1401)).toBe(false);
    expect(taps.tap('Box', 1500)).toBe(false);
    expect(taps.tap('Dose', 1600)).toBe(false);
  });

  test('ein dritter Tipp beginnt von vorn', () => {
    const taps = new DoubleTap<string>();
    expect([1000, 1100, 1200, 1300].map((time) => taps.tap('Box', time))).toEqual([
      false,
      true,
      false,
      true,
    ]);
  });
});

test('ein Finger, der sich weit bewegt hat, tippt nicht, auch wenn er zurückkehrt', () => {
  const press = new Press({ x: 100, y: 100 }, 0);
  press.move({ x: 108, y: 106 });
  expect(press.isTap).toBe(true);
  press.move({ x: 100, y: 130 });
  press.move({ x: 100, y: 100 });
  expect(press.isTap).toBe(false);
});
