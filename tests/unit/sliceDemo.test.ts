import { expect, test } from 'vitest';
import { DEMO_ITEMS, demoAt, LOOP_MS } from '../../src/core/sliceDemo';

/** Welche Zutaten zu dieser Zeit ganz zerteilt sind. */
const splitAt = (ms: number) =>
  DEMO_ITEMS.filter((_, index) => demoAt(ms).splits[index] === 1).map(({ kind }) => kind);

test('erst die Tomate allein, dann Pilz und Zwiebel in einem Wisch', () => {
  expect(demoAt(0)).toEqual({ strokes: [0, 0], splits: [0, 0, 0] });
  expect(splitAt(1000)).toEqual(['tomato']);
  expect(demoAt(1000).strokes).toEqual([1, 0]);
  expect(splitAt(1580)).toEqual(['tomato', 'mushroom']);
  expect(splitAt(2000)).toEqual(['tomato', 'mushroom', 'onion']);
  expect(demoAt(2000).strokes).toEqual([1, 1]);
});

test('nur die zweite Zutat eines Wischs zählt doppelt', () => {
  expect(DEMO_ITEMS.map(({ portions }) => portions)).toEqual([1, 1, 2]);
});

test('danach beginnt alles von vorn', () => {
  expect(demoAt(LOOP_MS - 1).splits).toEqual([1, 1, 1]);
  expect(demoAt(LOOP_MS)).toEqual(demoAt(0));
  expect(demoAt(LOOP_MS + 700)).toEqual(demoAt(700));
});
