import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest';
import { Level, Switch } from '../../src/settings';

let stored: Record<string, string>;

beforeEach(() => {
  stored = {};
  vi.stubGlobal('localStorage', {
    getItem: (key: string) => stored[key] ?? null,
    setItem: (key: string, value: string) => (stored[key] = value),
  });
});
afterEach(() => vi.unstubAllGlobals());

const drag = (level: Level, ...positions: number[]) => {
  for (const position of positions) level.slide(position);
  level.settle();
};

test('ein Schalter ist anfangs an und merkt sich die Wahl', () => {
  const first = new Switch('x');
  expect(first.enabled).toBe(true);
  first.toggle();
  expect(new Switch('x').enabled).toBe(false);
  expect(new Switch('y').enabled).toBe(true);
});

describe('Lautstärke', () => {
  test('ist anfangs voll', () => {
    const level = new Level('music');
    expect([level.position, level.gain, level.enabled]).toEqual([1, 1, true]);
  });

  test('bleibt nach dem Neuladen', () => {
    drag(new Level('music'), 0.8, 0.5);
    expect(new Level('music').position).toBe(0.5);
    expect(new Level('sound').position).toBe(1);
  });

  test('ein Stand aus einer früheren Version bleibt aus und wird beim Einschalten voll', () => {
    stored.music = 'off';
    const level = new Level('music');
    expect(level.enabled).toBe(false);
    level.toggle();
    expect(level.position).toBe(1);
  });

  test('ganz links ist aus, eingeschaltet gilt wieder die Lautstärke von davor', () => {
    const level = new Level('music');
    drag(level, 0.5);
    drag(level, 0.3, 0.1, 0);
    expect(level.enabled).toBe(false);
    expect(new Level('music').enabled).toBe(false);
    const reloaded = new Level('music');
    reloaded.toggle();
    expect(reloaded.position).toBe(0.5);
  });

  test('wer den Regler bewegt, schaltet damit ein', () => {
    const level = new Level('sound');
    level.toggle();
    expect(level.gain).toBe(0);
    drag(level, 0.5);
    expect(level.enabled).toBe(true);
    expect(level.gain).toBe(0.25);
  });

  test('Unlesbares und Unmögliches zählt nicht', () => {
    for (const saved of ['', 'laut', '-1', '0', '7', 'NaN']) {
      stored['music-volume'] = saved;
      expect(new Level('music').position, saved).toBe(1);
    }
    const level = new Level('sound');
    level.slide(3);
    expect(level.position).toBe(1);
    level.slide(-3);
    expect(level.position).toBe(0);
  });

  test('gilt auch ohne Speicher', () => {
    const fail = () => {
      throw new Error('gesperrt');
    };
    vi.stubGlobal('localStorage', { getItem: fail, setItem: fail });
    const level = new Level('music');
    drag(level, 0.5);
    expect(level.position).toBe(0.5);
  });
});
