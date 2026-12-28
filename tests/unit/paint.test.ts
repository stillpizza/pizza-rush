import { describe, expect, test } from 'vitest';
import type { Ingredient } from '../../src/core/ingredients';
import { SAUCE_RADIUS, type Piece } from '../../src/core/spread';
import { coverOf, meltAt } from '../../src/pizza/cheese';
import { paintPizza, type Recipe } from '../../src/pizza/paint';
import { blur, createGround, FIELD, finish } from '../../src/pizza/relief';
import type { Draw, Load } from '../../src/pizza/shapes';

const SIZE = 150;
const ground = finish(createGround(SIZE));

/** Ohne Browser gibt es kein Zeichenfeld, deshalb ist jedes Stück hier eine blaue Scheibe. */
const drawn: Load[] = [];
const PIECE_RADIUS = 20;
const drawDiscs: Draw = function* (load, size) {
  drawn.push(load);
  const color = new Uint8ClampedArray(size * size * 4);
  const height = new Uint8ClampedArray(size * size * 4);
  const pieces: readonly Piece[] = load.pieces ?? [];
  for (let i = 0; i < size * size; i++) {
    const { x, y } = spotOf(i);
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

  test('Extras liegen über dem Käse und werden nicht mitgebacken', () => {
    const plain = paint({ stage: 'crisp', toppings: ['cheese', 'cheese', 'cheese'] });
    const topped = paint({
      stage: 'crisp',
      toppings: ['cheese', 'cheese', 'cheese'],
      garnishes: ['basil'],
    });
    const blue = (pixels: Uint8ClampedArray) =>
      onSauce.filter((i) => pixels[i * 4 + 2]! > 150 && pixels[i * 4]! < 90).length;
    expect(blue(plain)).toBe(0);
    expect(blue(topped)).toBeGreaterThan(onSauce.length * 0.15);
  });
});
