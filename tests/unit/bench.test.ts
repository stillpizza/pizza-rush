import { expect, test } from 'vitest';
import { Bench, type BenchStep } from '../../src/core/bench';

/** Wie lange es dauert, bis die Theke dort angekommen ist. */
function rideTo(bench: Bench, target: BenchStep, step = 10): number {
  const end = target === 'toppings' ? 1 : 0;
  let time = 0;
  for (; bench.position !== end && time < 5000; time += step) bench.advance(step, target, true);
  return time;
}

test('sie steht erst bei Teig und Sauce', () => {
  const bench = new Bench();
  bench.advance(5000, 'dough', true);
  expect(bench.position).toBe(0);
  expect(bench.step).toBe('dough');
});

test('hin und zurück fährt sie in höchstens einer Sekunde, bei 60 und 120 Hz gleich schnell', () => {
  for (const hertz of [60, 120]) {
    const bench = new Bench();
    expect(rideTo(bench, 'toppings', 1000 / hertz)).toBeLessThan(900);
    expect(bench.step).toBe('toppings');
    expect(rideTo(bench, 'dough', 1000 / hertz)).toBeLessThan(500);
    expect(bench.step).toBe('dough');
  }
});

test('die fertige Sauce ist kurz zu sehen, dann fährt sie in eine Richtung', () => {
  const bench = new Bench();
  bench.advance(300, 'toppings', true);
  expect(bench.position).toBe(0);
  let last = 0;
  for (let time = 300; time < 1000; time += 10) {
    bench.advance(10, 'toppings', true);
    expect(bench.position).toBeGreaterThanOrEqual(last);
    last = bench.position;
  }
  expect(last).toBe(1);
});

test('solange ein Finger die Kelle hält oder niemand zusieht, bleibt sie stehen', () => {
  const bench = new Bench();
  for (let time = 0; time < 2000; time += 10) bench.advance(10, 'toppings', false);
  expect(bench.position).toBe(0);
  expect(rideTo(bench, 'toppings')).toBeGreaterThan(500);
  bench.advance(2000, 'toppings', false);
  expect(bench.position).toBe(1);
});
