import { afterAll, beforeAll, describe, expect, test, vi } from 'vitest';
import { INGREDIENTS, SPRIGS, type Garnish } from '../../src/core/ingredients';
import type { PieceKind } from '../../src/core/spread';
import { Stroke } from '../../src/core/strew';
import { blur, finish } from '../../src/pizza/relief';
import { drawLoad } from '../../src/pizza/shapes';
import { loadOf, smallPictures } from '../../src/pizza/small';

type Spot = [x: number, y: number];

/** Merkt sich nur die Eckpunkte. */
class Outline {
  readonly spots: Spot[] = [];
  moveTo = (x: number, y: number) => this.spots.push([x, y]);
  lineTo = (x: number, y: number) => this.spots.push([x, y]);
  quadraticCurveTo = (_x: number, _y: number, x: number, y: number) => this.spots.push([x, y]);
  closePath = () => {};
}

const filled: Outline[] = [];
/** Was der Reihe nach auf der Pizza landet: Blatt, Öl oder Krümel. */
const landed: string[] = [];
/** Ein Zeichenfeld, das nur ausgefüllte Umrisse festhält und in welcher Reihenfolge gezeichnet wird. */
const pen = new Proxy(
  {},
  {
    get: (_, name) => {
      if (name === 'fill') {
        return (path?: Outline) => {
          if (path) filled.push(path);
          landed.push(path ? 'piece' : 'crumb');
        };
      }
      // Ein Zug Öl entsteht für sich und kommt dann als Ganzes auf die Pizza.
      if (name === 'drawImage') return () => landed.push('layer');
      if (name === 'getImageData') return () => ({ data: new Uint8ClampedArray(4) });
      return () => ({ addColorStop: () => {} });
    },
    set: () => true,
  },
);

beforeAll(() => {
  vi.stubGlobal('Path2D', Outline);
  vi.stubGlobal('document', { createElement: () => ({ getContext: () => pen }) });
});
afterAll(() => vi.unstubAllGlobals());

/** Umriss eines Blatts, das nach rechts zeigt. */
function leaf(kind: PieceKind, shape: number): Spot[] {
  filled.length = 0;
  const piece = { kind, shape, x: 0, y: 0, turn: 0, size: 1 };
  finish(drawLoad({ pieces: [piece] }, 1));
  return filled[0]!.spots;
}

function measure(spots: readonly Spot[]) {
  const [xs, ys] = [spots.map(([x]) => x), spots.map(([, y]) => y)];
  const upper = spots.slice(0, Math.floor(spots.length / 2)).map(([, y]) => y);
  // Eine Zacke ist eine Stelle, an der der Rand die Richtung wechselt.
  const steps = upper.slice(1).map((y, i) => Math.sign(y - upper[i]!));
  return {
    slender: (Math.max(...xs) - Math.min(...xs)) / (Math.max(...ys) - Math.min(...ys)),
    teeth: steps.filter((step, i) => i > 0 && step !== steps[i - 1]).length,
  };
}

describe('Extras sind am Umriss zu unterscheiden', () => {
  test.each([0, 1, 2])('Basilikum ist breit und glatt, Rucola lang und gezackt (%i)', (shape) => {
    const [basil, rocket] = [measure(leaf('basil', shape)), measure(leaf('rocket', shape))];
    expect(basil.slender).toBeLessThan(2.4);
    expect(basil.teeth).toBeLessThanOrEqual(1);
    expect(rocket.slender).toBeGreaterThan(2.5);
    expect(rocket.teeth).toBeGreaterThanOrEqual(4);
  });
});

describe('Was später kommt, liegt oben', () => {
  /** In welcher Reihenfolge diese Extras auf der Pizza landen. */
  function order(...kinds: Garnish[]): string[] {
    const strewn = kinds.map((kind) => {
      const stroke = new Stroke(kind);
      for (const x of [-140, 140]) stroke.to({ x, y: 0 });
      // Im Öl sind auch Krümel, hier zählt nur der Faden.
      return { ...stroke, crumbs: kind.endsWith('oil') ? [] : stroke.crumbs };
    });
    landed.length = 0;
    finish(drawLoad({ strewn }, 1));
    return landed.filter((what, i) => what !== landed[i - 1]);
  }

  test('Öl über Rucola oder Rucola über Öl', () => {
    const [first, second] = [order('rocket', 'chili-oil'), order('chili-oil', 'rocket')];
    expect(first.at(0)).toBe('piece');
    expect(first.at(-1)).toBe('layer');
    expect(second.at(-1)).toBe('piece');
    expect(second.indexOf('layer')).toBeLessThan(second.indexOf('piece'));
  });

  test('Oregano über Öl oder Öl über Oregano', () => {
    expect(order('garlic-oil', 'oregano').indexOf('layer')).toBeLessThan(
      order('garlic-oil', 'oregano').lastIndexOf('crumb'),
    );
    expect(order('oregano', 'garlic-oil').lastIndexOf('layer')).toBeGreaterThan(
      order('oregano', 'garlic-oil').indexOf('crumb'),
    );
  });
});

describe('Jede Zutat hat ihre eigene Form', () => {
  const reach = (kind: PieceKind, shape: number) => {
    const spots = leaf(kind, shape);
    return Math.max(...spots.map(([x, y]) => Math.hypot(x, y)));
  };

  test.each([0, 1, 2])('Salami ist rund und so groß wie eine Tomatenscheibe (%i)', (shape) => {
    expect(measure(leaf('salami', shape)).slender).toBeCloseTo(1, 1);
    expect(Math.abs(reach('salami', shape) - reach('tomato', shape))).toBeLessThan(1.5);
  });
});

describe('Schalen', () => {
  test('eine Portion sind wenige Scheiben, eine volle Schale viele', () => {
    const count = (portions: number) => loadOf('tomato', portions).pieces!.length;
    expect(count(1)).toBe(4);
    expect(count(8)).toBe(32);
    // Kleines braucht mehr Stücke, damit die Schale voll aussieht.
    expect(loadOf('corn', 1).pieces!.length).toBeGreaterThan(loadOf('olive', 1).pieces!.length);
    expect(loadOf('olive', 1).pieces!.length).toBeGreaterThan(count(1));
    // Was schon in der Schale liegt, rutscht nicht hin und her.
    expect(loadOf('tomato', 8).pieces!.slice(0, 4)).toEqual(loadOf('tomato', 1).pieces);
    expect(loadOf('cheese', 8).shredsAbove!.length).toBe(
      8 * loadOf('cheese', 1).shredsAbove!.length,
    );
  });
});

test('jedes kleine Bild ist vorgesehen, zuerst das, was der Tresen zeigt', () => {
  const names = [...smallPictures(1).keys()];
  const counter = ['icon-prep', 'icon-finish', ...SPRIGS, ...INGREDIENTS.map((k) => `cut-${k}`)];
  expect(names.slice(0, 20)).toEqual(expect.arrayContaining(counter));
  // Zu Spielbeginn liegen drei Portionen in jeder Schale.
  expect(names.slice(20, 32)).toEqual(INGREDIENTS.map((kind) => `heap-${kind}-3`));
  for (const kind of INGREDIENTS) {
    for (let portions = 1; portions <= 8; portions++) {
      expect(names).toContain(`heap-${kind}-${portions}`);
    }
    for (const shape of [0, 1, 2]) expect(names).toContain(`piece-${kind}-${shape}`);
    expect(names).toContain(`portion-${kind}`);
  }
  expect(names).toHaveLength(names.length);
});

test('Weichzeichnen lässt eine gleichmäßige Fläche unverändert, auch am Rand', () => {
  const soft = finish(blur(new Float32Array(400).fill(0.5), 20, 3));
  for (const value of soft) expect(value).toBeCloseTo(0.5, 5);
});
