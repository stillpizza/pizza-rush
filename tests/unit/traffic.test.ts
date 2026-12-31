import { describe, expect, it } from 'vitest';
import { LANES, placeOf, type Lane } from '../../src/core/traffic';

const lanes = Object.entries(LANES) as [string, Lane][];
const on = ({ plan, ...lane }: Lane, seconds: number) =>
  plan
    .map(([start, who]) => ({ who, x: placeOf({ ...lane, plan }, start, seconds) }))
    .filter((item): item is { who: typeof item.who; x: number } => item.x !== null);

describe('Verkehr auf der Straße', () => {
  it('fährt in die Richtung seiner Spur', () => {
    expect(placeOf(LANES.near, 4, 5)).toBeCloseTo(-6);
    expect(placeOf(LANES.near, 4, 6)).toBeCloseTo(78);
    expect(placeOf(LANES.far, 9, 10)).toBeCloseTo(421);
    expect(placeOf(LANES.far, 9, 11)).toBeCloseTo(359);
  });

  it('beginnt nach dem Ende des Fahrplans von vorn', () => {
    expect(placeOf(LANES.near, 4, 6 + LANES.near.loop)).toBeCloseTo(78);
    expect(placeOf(LANES.near, 4, 3)).toBeNull();
  });

  it.each(lanes)('lässt auf „%s“ immer Abstand', (_name, lane) => {
    for (let second = 0; second < lane.loop; second += 0.5) {
      const places = on(lane, second)
        .map(({ x }) => x)
        .sort((a, b) => a - b);
      places.slice(1).forEach((x, i) => expect(x - places[i]!).toBeGreaterThan(130));
    }
  });

  it('zeigt mindestens alle 12 Sekunden ein Taxi, und nie mehr als vier Fahrzeuge', () => {
    let last = 0;
    for (let second = 0; second < 400; second += 0.5) {
      const cars = [...on(LANES.far, second), ...on(LANES.near, second)];
      expect(cars.length).toBeLessThanOrEqual(4);
      if (cars.some(({ who }) => who === 'taxi')) last = second;
      expect(second - last).toBeLessThan(12);
    }
  });

  it('zeigt schon im ersten Augenblick ein Taxi, eine Wolke und jemanden mit Hund', () => {
    const first = lanes.flatMap(([, lane]) => on(lane, 0));
    for (const who of ['taxi', 'cloud', 'walker-dog']) {
      expect(first.some((item) => item.who === who && item.x > 20 && item.x < 373)).toBe(true);
    }
  });
});
