import { describe, expect, test } from 'vitest';
import type { Point } from '../../src/core/flight';
import { GARNISHES, SPRIGS, type Garnish } from '../../src/core/ingredients';
import { CRUST_RADIUS } from '../../src/core/spread';
import { Hold, PORTION, scatter, Stroke } from '../../src/core/strew';

/** Zieht dieses Extra an diesen Punkten entlang. */
function pull(kind: Garnish, ...path: [number, number][]): Stroke {
  const stroke = new Stroke(kind);
  for (const [x, y] of path) stroke.to({ x, y });
  return stroke;
}

/** Eine ganze Portion, die sich von selbst verteilt hat. */
function scattered(kind: Garnish, share?: number): Stroke {
  const { stroke, path } = scatter(kind, share);
  for (const point of path) stroke.to(point);
  return stroke;
}

const away = ({ x, y }: Point) => Math.hypot(x, y);
const landed = ({ oil, crumbs, pieces }: Stroke): readonly Point[] => [
  ...oil,
  ...crumbs,
  ...pieces,
];

describe('Extras landen dort, wo man entlangfährt', () => {
  test.each(GARNISHES)('%s nur über der linken Hälfte liegt nur links', (kind) => {
    const rows = [-60, -20, 20, 60, 100].flatMap((y): [number, number][] => [
      [-110, y],
      [-40, y],
    ]);
    const stroke = pull(kind, ...rows, ...rows, ...rows);
    expect(stroke.empty).toBe(true);
    expect(landed(stroke).length).toBeGreaterThanOrEqual(9);
    for (const { x } of landed(stroke)) expect(x).toBeLessThan(0);
  });

  test('Öl ist ein Faden ohne Lücke von links nach rechts', () => {
    const { oil } = pull('chili-oil', [-160, 0], [160, 0]);
    const thread = oil.filter(({ from }) => from);
    expect(Math.min(...thread.map(({ x }) => x))).toBeLessThan(-125);
    expect(Math.max(...thread.map(({ x }) => x))).toBeGreaterThan(125);
    thread.slice(1).forEach(({ from }, i) => {
      expect(from).toMatchObject({ x: thread[i]!.x, y: thread[i]!.y });
    });
  });

  test('neben der Pizza landet nichts, und danach beginnt ein neuer Faden', () => {
    const stroke = pull('garlic-oil', [-100, -50], [-300, -50], [-300, 50], [-100, 50]);
    for (const { from, y } of stroke.oil) if (from) expect(Math.abs(from.y - y)).toBeLessThan(10);
    for (const point of landed(stroke)) expect(away(point)).toBeLessThan(CRUST_RADIUS);
    // Nur die beiden kurzen Stücke über der Pizza zählen.
    expect(stroke.length).toBeLessThan(80);
  });

  test('auch ein schneller Zug zählt, der die Pizza zwischen zwei Meldungen überspringt', () => {
    const stroke = pull('oregano', [-300, 0], [300, 0]);
    expect(stroke.crumbs.length).toBeGreaterThan(80);
    expect(stroke.length).toBeGreaterThan(PORTION * 0.4);
  });

  test('wer langsam zieht, bekommt einen dickeren Faden', () => {
    const width = (speed: number) => {
      const stroke = new Stroke('chili-oil');
      for (const x of [-160, 160]) stroke.to({ x, y: 0 }, speed);
      const beads = stroke.oil.filter(({ from }) => from);
      return beads.reduce((sum, { size }) => sum + size, 0) / beads.length;
    };
    expect(width(0.1)).toBeGreaterThan(width(2) * 1.3);
  });

  test('ist die Hand leer, kommt nichts mehr', () => {
    const rows = [-60, -20, 20, 60].flatMap((y): [number, number][] => [
      [-160, y],
      [160, y],
    ]);
    const stroke = pull('chili', ...rows);
    const { length } = stroke.crumbs;
    expect(length).toBeGreaterThan(200);
    stroke.to({ x: 0, y: 0 });
    expect(stroke.crumbs).toHaveLength(length);
  });
});

describe('Langsam ziehen und still halten', () => {
  /** Zieht mit so vielen Punkten je Sekunde nach rechts, wie die Ansicht es Bild für Bild tut. */
  function drag(hz: number, speed: number, seconds: number, jitter = 0): Stroke {
    const stroke = new Stroke('chili-oil');
    let at = { x: -120, y: 0 };
    const hold = new Hold(at);
    stroke.to(at);
    for (let i = 1; i <= seconds * hz; i++) {
      at = { x: -120 + (speed * i) / hz, y: i % 2 ? jitter : -jitter };
      hold.move(at);
      if (!hold.still) stroke.to(at);
      const beside = hold.wait(1000 / hz);
      if (beside) stroke.to(beside);
    }
    return stroke;
  }

  test.each([60, 120])('bei %i Hz verbraucht ein langsamer Zug nur seinen Weg', (hz) => {
    for (const speed of [40, 100, 200]) {
      const { length, oil } = drag(hz, speed, 200 / speed);
      expect(length).toBeGreaterThan(190);
      expect(length).toBeLessThan(205);
      for (const { y, from } of oil) if (from) expect(Math.abs(y)).toBeLessThan(1);
    }
  });

  test.each([0, 0.5])('still gehalten hängt nur von der Zeit ab, auch mit Zittern %f', (jitter) => {
    for (const hz of [60, 120]) {
      const { length } = drag(hz, 0, 2, jitter);
      expect(length / PORTION).toBeGreaterThan(0.28);
      expect(length / PORTION).toBeLessThan(0.45);
    }
  });
});

describe('Extras verteilen sich von selbst', () => {
  test.each(GARNISHES)('%s liegt danach in jedem Viertel der Pizza', (kind) => {
    for (let i = 0; i < 10; i++) {
      const stroke = scattered(kind);
      for (const point of landed(stroke)) expect(away(point)).toBeLessThan(CRUST_RADIUS);
      for (const [left, top] of [
        [true, true],
        [true, false],
        [false, true],
        [false, false],
      ]) {
        const here = landed(stroke).filter(({ x, y }) => x < 0 === left && y < 0 === top);
        expect(here.length).toBeGreaterThanOrEqual(1);
      }
    }
  });

  test.each(SPRIGS)('von %s fallen so viele Stücke wie von Hand', (kind) => {
    const rows = [-60, 0, 60].flatMap((y): [number, number][] => [
      [-160, y],
      [160, y],
    ]);
    const byHand = pull(kind, ...rows).pieces.length;
    expect(Math.abs(scattered(kind).pieces.length - byHand)).toBeLessThanOrEqual(1);
    // War schon die halbe Portion drauf, verteilt sich nur noch der Rest.
    expect(scattered(kind, 0.5).pieces.length).toBeLessThan(byHand * 0.65);
  });

  test('zwei Öle liegen nicht genau übereinander', () => {
    expect(scatter('chili-oil').path).not.toEqual(scatter('garlic-oil').path);
  });
});
