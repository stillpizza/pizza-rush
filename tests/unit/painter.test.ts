import { describe, expect, test } from 'vitest';
import type { Ingredient } from '../../src/core/ingredients';
import type { Picture } from '../../src/pizza/canvas';
import type { Recipe } from '../../src/pizza/paint';
import { Painter, type Urgency } from '../../src/pizza/painter';
import { FIELD } from '../../src/pizza/relief';
import type { Draw } from '../../src/pizza/shapes';

/** Ohne Zeichenfeld: leere Bilder, und jeder Schritt dauert auf dieser Uhr gleich lang. */
function setUp(stepMs = 1) {
  let clock = 0;
  let painted = 0;
  const draw: Draw = function* (_, size) {
    yield;
    const empty = () => new Uint8ClampedArray(size * size * 4);
    return { color: empty(), height: empty() };
  };
  const painter = new Painter(60 / FIELD, {
    draw,
    toPicture: () => ({ number: painted++, width: 60 }) as unknown as Picture,
    now: () => (clock += stepMs),
  });
  /** Ein Bild des Spiels. Liefert, wie lange gemalt wurde. */
  const frame = (wishes: readonly (readonly [Recipe, Urgency])[]) => {
    const pictures = wishes.map(([recipe, urgency]) => painter.want(recipe, urgency));
    const before = clock;
    painter.advance();
    return { pictures, ms: clock - before };
  };
  /** Bis alle Wünsche erfüllt sind. */
  const until = (wishes: readonly (readonly [Recipe, Urgency])[]) => {
    for (let frames = 1; frames < 1000; frames++) {
      if (frame(wishes).pictures.every(Boolean)) return frames;
    }
    throw new Error('Wird nie fertig');
  };
  return { painter, frame, until, painted: () => painted };
}

const recipe = (...toppings: Ingredient[]): Recipe => ({ stage: 'raw', sauced: true, toppings });

describe('Malen in kleinen Schritten', () => {
  test('malt je Bild des Spiels nur kurz, für später noch kürzer', () => {
    const { frame } = setUp();
    let longest = 0;
    for (let i = 0; i < 40; i++) {
      longest = Math.max(longest, frame([[recipe('tomato'), 'now']]).ms);
    }
    expect(longest).toBeLessThanOrEqual(8);
    longest = 0;
    for (let i = 0; i < 40; i++) {
      longest = Math.max(longest, frame([[recipe('bacon'), 'ahead']]).ms);
    }
    expect(longest).toBeLessThanOrEqual(5);
  });

  test('dauert ein Schritt zu lang, geht es trotzdem weiter', () => {
    const { until } = setUp(20);
    expect(until([[recipe('tomato'), 'now']])).toBeGreaterThan(5);
  });

  test('worauf jemand wartet, kommt zuerst dran', () => {
    const { frame } = setUp();
    const [later, now] = [recipe('tomato'), recipe('bacon')];
    for (;;) {
      const [first, second] = frame([
        [later, 'ahead'],
        [now, 'now'],
      ]).pictures;
      if (!first && !second) continue;
      expect(first).toBeNull();
      expect(second).not.toBeNull();
      break;
    }
  });

  test('was niemand mehr wünscht, wird nicht fertig gemalt', () => {
    const { frame, until, painted } = setUp();
    frame([[recipe('tomato'), 'now']]);
    until([[recipe('bacon'), 'now']]);
    expect(painted()).toBe(1);
  });

  test('dieselbe Pizza wird nur einmal gemalt, auch für mehrere Stationen', () => {
    const { until, painted } = setUp();
    until([
      [recipe('tomato'), 'now'],
      [recipe('tomato'), 'ahead'],
    ]);
    until([[recipe('tomato'), 'now']]);
    expect(painted()).toBe(1);
  });
});

describe('Bilder werden wieder frei', () => {
  test('alte Bilder verschwinden, gebrauchte bleiben', () => {
    const { painter, until, painted } = setUp();
    const used = recipe('cheese');
    until([[recipe(), 'now']]);
    const first = painter.want(recipe(), 'now')!;
    for (let count = 1; count <= 20; count++) {
      const toppings = Array<Ingredient>(count).fill('tomato');
      until([
        [used, 'ahead'],
        [recipe(...toppings), 'now'],
      ]);
    }
    expect(painter.kept).toBeLessThanOrEqual(9);
    // Safari räumt sonst zu spät auf: Verworfene Bilder geben ihren Speicher sofort her.
    expect(first.width).toBe(0);
    const before = painted();
    until([[used, 'now']]);
    expect(painted()).toBe(before);
  });

  test('gerade gebrauchte Bilder bleiben, auch wenn es viele sind', () => {
    const { until, painted } = setUp();
    const wishes = Array.from(
      { length: 14 },
      (_, i) => [recipe(...Array<Ingredient>(i).fill('tomato')), 'ahead'] as const,
    );
    until(wishes);
    for (let i = 0; i < 5; i++) until(wishes);
    expect(painted()).toBe(14);
  });
});
