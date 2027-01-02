import { describe, expect, test } from 'vitest';
import type { Garnish, Ingredient } from '../../src/core/ingredients';
import { CRUST_RADIUS, SAUCE_RADIUS, spreadToppings, type Piece } from '../../src/core/spread';
import { Stroke } from '../../src/core/strew';
import { coverOf, meltAt } from '../../src/pizza/cheese';
import { paintPizza, type Recipe } from '../../src/pizza/paint';
import { blur, createGround, FIELD, finish } from '../../src/pizza/relief';
import type { Draw, Load } from '../../src/pizza/shapes';

const SIZE = 150;
const ground = finish(createGround(SIZE));

/**
 * Ohne Browser gibt es kein Zeichenfeld, deshalb ist jedes Stück hier eine blaue Scheibe und Öl ein
 * halb durchsichtiger grüner Faden, der im Höhenbild nur Rot anhebt.
 */
const drawn: Load[] = [];
const PIECE_RADIUS = 20;
const drawDiscs: Draw = function* (load, size) {
  drawn.push(load);
  const color = new Uint8ClampedArray(size * size * 4);
  const height = new Uint8ClampedArray(size * size * 4);
  const strewn = load.strewn ?? [];
  const pieces: readonly Piece[] = load.pieces ?? strewn.flatMap(({ pieces }) => pieces);
  const oil = strewn.flatMap(({ oil }) => oil);
  for (let i = 0; i < size * size; i++) {
    const { x, y } = spotOf(i);
    if (oil.some((drop) => Math.hypot(drop.x - x, drop.y - y) < 4)) {
      color.set([0, 255, 0, 190], i * 4);
      height.set([72, 0, 0, 255], i * 4);
    }
    if (pieces.some((piece) => Math.hypot(piece.x - x, piece.y - y) < PIECE_RADIUS)) {
      color.set([20, 40, 230, 255], i * 4);
      height.set([165], i * 4);
    }
  }
  yield;
  return { color, height };
};

function spotOf(i: number) {
  return {
    x: (((i % SIZE) + 0.5) / SIZE - 0.5) * FIELD,
    y: ((Math.floor(i / SIZE) + 0.5) / SIZE - 0.5) * FIELD,
  };
}

const paint = (recipe: Partial<Recipe>) =>
  finish(
    paintPizza(ground, { stage: 'classic', sauced: true, toppings: [], ...recipe }, drawDiscs),
  );

const spots = Array.from({ length: SIZE * SIZE }, (_, i) => i);
const onSauce = spots.filter((i) => ground.away[i]! < 105);
const onCrust = spots.filter((i) => ground.across[i]! > 0.3 && ground.across[i]! < 0.8);

const average = (pixels: Uint8ClampedArray, where: number[]) =>
  where.reduce((sum, i) => sum + pixels[i * 4]! + pixels[i * 4 + 1]! + pixels[i * 4 + 2]!, 0) /
  (where.length * 3);
/** Käse ist gelb: viel Rot und Grün. Sauce hat kaum Grün, die Scheiben sind blau. */
const yellow = (pixels: Uint8ClampedArray, i: number) =>
  pixels[i * 4]! > 150 && pixels[i * 4 + 1]! > 110;
const share = (pixels: Uint8ClampedArray) =>
  onSauce.filter((i) => yellow(pixels, i)).length / onSauce.length;

const OTHERS: readonly Ingredient[] = ['tomato', 'mushroom', 'bacon'];
const withCheese = (portions: number): Ingredient[] => [
  ...OTHERS,
  ...new Array<Ingredient>(portions).fill('cheese'),
];

describe('Boden wie von Hand gedehnt', () => {
  const edgeAt = (angle: number) => {
    let edge = 0;
    for (const i of spots) {
      const { x, y } = spotOf(i);
      const off = Math.atan2(y, x) - angle;
      if (Math.abs(Math.atan2(Math.sin(off), Math.cos(off))) > 0.03) continue;
      if (ground.away[i]! <= CRUST_RADIUS) edge = Math.max(edge, Math.hypot(x, y));
    }
    return edge;
  };

  test('er ist fast rund und ragt nirgends über seinen Platz hinaus', () => {
    const edges = Array.from({ length: 24 }, (_, i) => edgeAt((i * Math.PI) / 12));
    expect(Math.max(...edges)).toBeLessThan(CRUST_RADIUS + 3);
    expect(Math.min(...edges)).toBeGreaterThan(CRUST_RADIUS * 0.9);
    expect(Math.max(...edges) - Math.min(...edges)).toBeGreaterThan(CRUST_RADIUS * 0.03);
  });

  test('Fingerabdrücke sind nur ohne Sauce zu sehen', () => {
    const flat = { ...ground, prints: new Float32Array(SIZE * SIZE) };
    for (const [sauced, same] of [
      [false, false],
      [true, true],
    ] as const) {
      const recipe: Recipe = { stage: 'raw', sauced, toppings: [] };
      const [dented, smooth] = [ground, flat].map((on) =>
        finish(paintPizza(on, recipe, drawDiscs)),
      );
      expect(onSauce.every((i) => dented![i * 4] === smooth![i * 4])).toBe(same);
    }
  });

  test('der Rand endet vorn nicht in einer dunklen Linie', () => {
    const pixels = finish(
      paintPizza(ground, { stage: 'raw', sauced: false, toppings: [] }, drawDiscs),
    );
    const front = spots.filter((i) => spotOf(i).y > 90 && ground.away[i]! < CRUST_RADIUS - 1);
    const outermost = front.filter((i) => ground.away[i]! > CRUST_RADIUS - 4);
    expect(outermost.length).toBeGreaterThan(20);
    for (const i of outermost) expect(pixels[i * 4]!).toBeGreaterThan(130);
  });
});

describe('Käsemenge ist zu sehen', () => {
  test.each(['light', 'classic', 'crisp'] as const)('ohne Käse ist %s nichts gelb', (stage) => {
    expect(coverOf(0)).toBeNull();
    // Einzelne Bildpunkte dürfen als Glanzlicht hell aufleuchten.
    expect(share(paint({ stage, toppings: OTHERS }))).toBeLessThan(0.001);
    expect(share(paint({ stage, toppings: withCheese(1) }))).toBeGreaterThan(0.1);
  });

  test('ohne Käse gibt es roh keine Raspel, mit Käse schon', () => {
    drawn.length = 0;
    paint({ stage: 'raw', toppings: OTHERS });
    paint({ stage: 'raw', toppings: withCheese(1) });
    const [without, one] = drawn.map((load) => [
      ...(load.shredsBelow ?? []),
      ...(load.shredsAbove ?? []),
    ]);
    expect(without).toEqual([]);
    expect(one!.length).toBeGreaterThan(50);
  });

  test('gebacken sind keine Raspel mehr da', () => {
    drawn.length = 0;
    paint({ stage: 'light', toppings: withCheese(2) });
    expect(drawn[0]!.shredsBelow).toEqual([]);
    expect(drawn[0]!.shredsAbove).toEqual([]);
  });

  /** Anteil der Sauce und der Zutaten, auf dem geschmolzener Käse liegt. */
  function covered(portions: number): number {
    const cover = coverOf(portions)!;
    const heights = new Float32Array(SIZE * SIZE);
    const pixels = paint({ toppings: OTHERS });
    for (const i of spots) if (pixels[i * 4 + 2]! > pixels[i * 4]!) heights[i] = 5.8;
    const above = finish(blur(heights, SIZE, 1.3));
    const inside = spots.filter((i) => ground.inner[i]! < SAUCE_RADIUS);
    return inside.filter((i) => meltAt(ground, i, cover, above[i]!) > 0.4).length / inside.length;
  }

  test('ein Käse bedeckt etwa ein Viertel, zwei gut die Hälfte, drei etwa vier Fünftel', () => {
    expect(covered(1)).toBeGreaterThan(0.18);
    expect(covered(1)).toBeLessThan(0.35);
    expect(covered(2)).toBeGreaterThan(0.48);
    expect(covered(2)).toBeLessThan(0.68);
    expect(covered(3)).toBeGreaterThan(0.7);
    expect(covered(3)).toBeLessThan(0.9);
  });

  test('auch unter drei Käse und mehr schauen Zutaten heraus', () => {
    const blue = (portions: number) => {
      const pixels = paint({ toppings: withCheese(portions) });
      return onSauce.filter((i) => pixels[i * 4 + 2]! > pixels[i * 4]!).length;
    };
    const all = blue(0);
    expect(blue(1)).toBeLessThan(all);
    expect(blue(2)).toBeLessThan(blue(1));
    expect(blue(3)).toBeLessThan(blue(2));
    expect(blue(3)).toBeGreaterThan(all * 0.04);
    expect(blue(5)).toBeGreaterThan(all * 0.03);
  });
});

describe('Mozzarella schmilzt zu Fladen', () => {
  const white = (pixels: Uint8ClampedArray, i: number) =>
    pixels[i * 4]! > 170 && pixels[i * 4 + 1]! > 160 && pixels[i * 4 + 2]! > 130;
  const golden = (pixels: Uint8ClampedArray, i: number) =>
    pixels[i * 4]! > 190 && pixels[i * 4 + 1]! > 130 && pixels[i * 4 + 2]! < pixels[i * 4]! * 0.55;
  const count = (pixels: Uint8ClampedArray, is: typeof white) =>
    onSauce.filter((i) => is(pixels, i)).length;
  const slices = spreadToppings(['mozzarella']).flat();
  const nearSlice = (radius: number) =>
    spots.filter((i) => {
      const { x, y } = spotOf(i);
      return slices.some((slice) => Math.hypot(slice.x - x, slice.y - y) < radius);
    });

  test('roh liegen Scheiben da, gebacken keine mehr, dafür breitere Fladen an denselben Stellen', () => {
    drawn.length = 0;
    paint({ stage: 'raw', toppings: ['mozzarella'] });
    const pixels = paint({ stage: 'light', toppings: ['mozzarella'] });
    expect(drawn.map(({ pieces }) => pieces!.length)).toEqual([4, 0]);
    const middles = nearSlice(8);
    expect(middles.filter((i) => white(pixels, i)).length / middles.length).toBeGreaterThan(0.95);
    const all = spots.filter((i) => ground.inner[i]! < SAUCE_RADIUS && white(pixels, i)).length;
    expect(all).toBeGreaterThan(nearSlice(22).length * 1.1);
  });

  test('zwei bedecken mindestens anderthalbmal so viel wie eine, und Sauce bleibt zu sehen', () => {
    const [one, two] = [1, 2].map((portions) =>
      count(paint({ toppings: new Array<Ingredient>(portions).fill('mozzarella') }), white),
    ) as [number, number];
    expect(one).toBeGreaterThan(onSauce.length * 0.1);
    expect(two).toBeGreaterThan(one * 1.5);
    expect(two).toBeLessThan(onSauce.length * 0.6);
  });

  test('ohne geriebenen Käse ist in keiner Backstufe gelber Käse zu sehen', () => {
    for (const stage of ['raw', 'burnt'] as const) {
      expect(count(paint({ stage, toppings: ['mozzarella', 'mozzarella'] }), golden)).toBe(0);
    }
    for (const stage of ['light', 'classic', 'crisp'] as const) {
      const [melted, grated] = (['mozzarella', 'cheese'] as const).map((kind) =>
        count(paint({ stage, toppings: [kind, kind] }), golden),
      ) as [number, number];
      // Um jeden braunen Fleck liegt ein schmaler goldener Übergang, mehr nicht.
      expect(melted, stage).toBeLessThan(grated * 0.1);
    }
  });

  test('liegen beide auf der Pizza, sind Gelb und Weiß nebeneinander zu sehen', () => {
    const pixels = paint({ toppings: ['cheese', 'mozzarella'] });
    expect(count(pixels, golden) / onSauce.length).toBeGreaterThan(0.05);
    expect(count(pixels, white) / onSauce.length).toBeGreaterThan(0.08);
  });

  test('von zart bis kross bekommt er mehr braune Flecken', () => {
    const where = nearSlice(20);
    const brown = (['light', 'classic', 'crisp'] as const).map((stage) => {
      const pixels = paint({ stage, toppings: ['mozzarella'] });
      return where.filter((i) => pixels[i * 4 + 2]! < 110).length / where.length;
    }) as [number, number, number];
    expect(brown[0]).toBeLessThan(0.03);
    expect(brown[1]).toBeGreaterThan(brown[0] + 0.03);
    expect(brown[2]).toBeGreaterThan(brown[1] + 0.01);
    expect(brown[2]).toBeLessThan(0.5);
  });
});

describe('Backen verändert die ganze Pizza', () => {
  const stages = ['raw', 'light', 'classic', 'crisp', 'burnt'] as const;

  test('der Rand wird mit jeder Stufe dunkler, verbrannt ist er fast schwarz', () => {
    const tones = stages.map((stage) => average(paint({ stage }), onCrust));
    for (let i = 1; i < tones.length; i++) expect(tones[i]).toBeLessThan(tones[i - 1]! - 8);
    expect(tones.at(-1)).toBeLessThan(60);
  });

  test('auch der Belag wird dunkler', () => {
    const raw = paint({ stage: 'raw', toppings: OTHERS });
    const onPieces = spots.filter((i) => raw[i * 4 + 2]! > raw[i * 4]!);
    const tones = stages.map((stage) => average(paint({ stage, toppings: OTHERS }), onPieces));
    for (let i = 1; i < tones.length; i++) expect(tones[i]).toBeLessThan(tones[i - 1]! - 2);
  });

  test('auch der Käse wird dunkler', () => {
    const tones = stages
      .slice(1)
      .map((stage) => average(paint({ stage, toppings: ['cheese', 'cheese', 'cheese'] }), onSauce));
    for (let i = 1; i < tones.length; i++) expect(tones[i]).toBeLessThan(tones[i - 1]! - 5);
    expect(tones.at(-1)).toBeLessThan(75);
  });

  test('dieselbe Pizza sieht immer gleich aus', () => {
    const recipe = { toppings: withCheese(2) };
    expect(paint(recipe)).toEqual(paint(recipe));
  });

  test('ohne Sauce ist nichts rot', () => {
    const red = (pixels: Uint8ClampedArray) =>
      onSauce.filter((i) => pixels[i * 4]! > pixels[i * 4 + 1]! * 2).length;
    expect(red(paint({ stage: 'raw', sauced: false }))).toBe(0);
    expect(red(paint({ stage: 'raw' }))).toBeGreaterThan(onSauce.length * 0.95);
  });
});

describe('Fertige Pizza zeigt Schnitte und Extras', () => {
  const alphaAlong = (pixels: Uint8ClampedArray, angle: number) => {
    const turned = (angle * Math.PI) / 180;
    return [-120, -80, -40, 40, 80, 120].map((distance) => {
      const column = Math.floor(((Math.sin(turned) * distance) / FIELD + 0.5) * SIZE);
      const row = Math.floor(((-Math.cos(turned) * distance) / FIELD + 0.5) * SIZE);
      return pixels[(row * SIZE + column) * 4 + 3]!;
    });
  };

  test('ein Schnitt ist ein Spalt von Rand zu Rand', () => {
    const pixels = paint({ toppings: withCheese(3), cuts: [90] });
    for (const alpha of alphaAlong(pixels, 90)) expect(alpha).toBeLessThan(140);
    for (const alpha of alphaAlong(pixels, 0)) expect(alpha).toBe(255);
    for (const alpha of alphaAlong(paint({}), 90)) expect(alpha).toBe(255);
  });

  /** Ein Zug von links nach rechts und zurück. */
  const pull = (kind: Garnish) => {
    const stroke = new Stroke(kind);
    for (const [x, y] of [
      [-160, -30],
      [160, -30],
      [160, 30],
      [-160, 30],
    ] as const) {
      stroke.to({ x, y });
    }
    return stroke;
  };

  test('Extras liegen über dem Käse und werden nicht mitgebacken', () => {
    const plain = paint({ stage: 'crisp', toppings: ['cheese', 'cheese', 'cheese'] });
    const topped = paint({
      stage: 'crisp',
      toppings: ['cheese', 'cheese', 'cheese'],
      strewn: [pull('basil')],
    });
    const blue = (pixels: Uint8ClampedArray) =>
      onSauce.filter((i) => pixels[i * 4 + 2]! > 150 && pixels[i * 4]! < 90).length;
    expect(blue(plain)).toBe(0);
    expect(blue(topped)).toBeGreaterThan(onSauce.length * 0.15);
  });

  test('durch Öl scheint die Pizza, und es glänzt', () => {
    const recipe = { toppings: withCheese(1) };
    const [plain, oiled] = [paint(recipe), paint({ ...recipe, strewn: [pull('chili-oil')] })];
    const thread = onSauce.filter((i) => Math.abs(spotOf(i).y + 30) < 2.5);
    const green = (pixels: Uint8ClampedArray, i: number) => pixels[i * 4 + 1]! - pixels[i * 4]!;
    for (const i of thread) expect(green(oiled, i)).toBeGreaterThan(green(plain, i) + 40);
    // Reines Grün hätte kein Rot. Darunter ist die Pizza aber noch zu sehen.
    expect(thread.filter((i) => oiled[i * 4]! > 20).length).toBeGreaterThan(thread.length * 0.9);
    // Blau kann hier nur vom Licht kommen.
    const lit = onSauce.filter((i) => oiled[i * 4 + 2]! > plain[i * 4 + 2]! + 25);
    expect(lit.length).toBeGreaterThan(50);
  });

  test('ein Schnitt geht auch durch die Extras', () => {
    const pixels = paint({ cuts: [0], strewn: [pull('garlic-oil'), pull('rocket')] });
    for (const alpha of alphaAlong(pixels, 0)) expect(alpha).toBeLessThan(140);
  });
});
