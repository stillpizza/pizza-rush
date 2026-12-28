import { isSprig, type Garnish, type Ingredient } from '../core/ingredients';
import type { Stage } from '../core/oven';
import type { Splash } from '../core/season';
import { drawSeason } from './season';
import {
  CRUST_RADIUS,
  spreadCheese,
  spreadToppings,
  type Piece,
} from '../core/spread';
import { coverOf, meltAt, mozzarellaAt, puddlesOf } from './cheese';
import { blur, FIELD, ramp, rampAt, rgb, ROWS, smooth, type Ground, type Steps } from './relief';
import { TALL, type Draw, type Layer } from './shapes';

/** Alles, was man einer Pizza ansieht. */
export interface Recipe {
  readonly stage: Stage;
  readonly sauced: boolean;
  /** In der Reihenfolge, in der sie aufgelegt wurden. */
  readonly toppings: readonly Ingredient[];
  /** Richtungen der Schnitte in Grad ab der Senkrechten. */
  readonly cuts?: readonly number[];
  readonly garnishes?: readonly Garnish[];
  readonly splashes?: readonly Splash[];
}

interface Baked {
  /** Bräunung des Teigs, 0 roh bis 1 verkohlt. */
  readonly dough: number;
  /** Wie kräftig seine Röstflecken sind. */
  readonly spots: number;
  readonly cheese: number;
  readonly blisters: number;
  readonly sauce: string;
  readonly sauceDark: string;
  readonly gloss: number;
}

const BAKED: Record<Stage, Baked> = {
  raw: {
    dough: 0.06,
    spots: 0,
    cheese: 0,
    blisters: 0,
    sauce: '#df3a22',
    sauceDark: '#b8210f',
    gloss: 0.5,
  },
  light: {
    dough: 0.24,
    spots: 0.08,
    cheese: 0.12,
    blisters: 0.04,
    sauce: '#d5341b',
    sauceDark: '#a81c0d',
    gloss: 0.55,
  },
  classic: {
    dough: 0.4,
    spots: 0.3,
    cheese: 0.25,
    blisters: 0.46,
    sauce: '#c42c14',
    sauceDark: '#8f170a',
    gloss: 0.5,
  },
  crisp: {
    dough: 0.55,
    spots: 0.42,
    cheese: 0.35,
    blisters: 0.58,
    sauce: '#a5210f',
    sauceDark: '#701006',
    gloss: 0.36,
  },
  burnt: {
    dough: 0.97,
    spots: 0.12,
    cheese: 0.95,
    blisters: 0.2,
    sauce: '#3a140c',
    sauceDark: '#1d0a07',
    gloss: 0.08,
  },
};

const DOUGH = ramp(
  [0, '#fdf0d2'],
  [0.18, '#fbdfa8'],
  [0.36, '#f5bd63'],
  [0.52, '#e2923a'],
  [0.68, '#b7601f'],
  [0.84, '#6b3012'],
  [1, '#22120c'],
);
const CHEESE = ramp(
  [0, '#fff0b8'],
  [0.2, '#ffdc80'],
  [0.4, '#fdb944'],
  [0.6, '#e88a28'],
  [0.78, '#a9531a'],
  [0.9, '#5d2a12'],
  [1, '#22120c'],
);

const MOZZARELLA = ramp(
  [0, '#fffdf6'],
  [0.2, '#fff7e4'],
  [0.4, '#fbe6bd'],
  [0.6, '#dd9a4c'],
  [0.78, '#94501f'],
  [0.9, '#55280f'],
  [1, '#22120c'],
);

/** Farbe des Teigrands von der Seite. */
export function sideColor(stage: Stage): string {
  const at = rampAt(BAKED[stage].dough * 0.9 + 0.06);
  return `rgb(${DOUGH[at]!.toFixed()} ${DOUGH[at + 1]!.toFixed()} ${DOUGH[at + 2]!.toFixed()})`;
}

/** Richtung zum Licht: von links oben. */
const LIGHT = { x: -0.42, y: -0.56, z: 0.71 };
/** Mitte zwischen Licht und Blick von oben. Dorthin geneigte Stellen glänzen. */
const SHINE = { x: -0.227, y: -0.303, z: 0.925 };

/** Höhe des Teigrands quer zu ihm, 0 bis 1. */
const crustAt = (across: number) => Math.max(0, 1 - Math.pow(Math.abs(across * 2 - 1), 2.5));

/** So viele Bildpunkte werden am Stück gerechnet. */
const PIXELS_AT_ONCE = 60_000;

/** Höhe der Stücke in Punkten. */
function* heightsOf({ color, height }: Layer): Steps<Float32Array> {
  const heights = new Float32Array(color.length / 4);
  for (let i = 0; i < heights.length; i++) {
    if (i % PIXELS_AT_ONCE === 0) yield;
    const alpha = color[i * 4 + 3]!;
    if (alpha > 8) heights[i] = (height[i * 4]! / 255) * TALL * (alpha / 255);
  }
  return heights;
}

/** Halbe Breite eines Spalts zwischen zwei Stücken. */
const GAP = 1.3;

/** Abstand jedes Bildpunkts zum nächsten Schnitt. */
function* distanceToCuts(ground: Ground, cuts: readonly number[]): Steps<Float32Array | null> {
  if (cuts.length === 0) return null;
  const { size, medium } = ground;
  const sides = cuts.map((angle) => {
    const turned = (angle * Math.PI) / 180;
    return [Math.cos(turned), Math.sin(turned)] as const;
  });
  const distances = new Float32Array(size * size);
  for (let i = 0; i < distances.length; i++) {
    if (i % PIXELS_AT_ONCE === 0) yield;
    const x = (((i % size) + 0.5) / size - 0.5) * FIELD;
    const y = ((Math.floor(i / size) + 0.5) / size - 0.5) * FIELD;
    let nearest = FIELD;
    for (const [dx, dy] of sides) nearest = Math.min(nearest, Math.abs(x * dx + y * dy));
    distances[i] = nearest + (medium[i]! - 0.5) * 0.9;
  }
  return distances;
}

/**
 * Malt die Pizza von oben: Jede Schicht hat Farbe und Höhe, danach fällt Licht darauf. So liegt der Käse
 * an den Zutaten an, statt wie ein Aufkleber darüber.
 *
 * @returns Rot, Grün, Blau und Deckkraft je Bildpunkt eines Quadrats von FIELD Punkten Breite
 */
export function* paintPizza(
  ground: Ground,
  recipe: Recipe,
  draw: Draw,
): Steps<Uint8ClampedArray<ArrayBuffer>> {
  const { size, away, across, coarse, medium, fine, blister, swirl, oil } = ground;
  const { stage, sauced, toppings, cuts = [], splashes = [] } = recipe;
  const scale = size / FIELD;
  const baked = BAKED[stage];
  const raw = stage === 'raw';
  const portions = toppings.filter((kind) => kind === 'cheese').length;
  const cover = raw ? null : coverOf(portions);
  const laid = spreadToppings(toppings).flat();
  // Gebacken sind seine Scheiben zerlaufen, alles andere bleibt in Stücken.
  const isMelted = ({ kind }: Piece) => !raw && kind === 'mozzarella';
  const puddles = yield* puddlesOf(ground, laid.filter(isMelted));

  const shreds = raw ? spreadCheese(portions).flat() : [];
  const load = yield* draw(
    {
      shredsBelow: shreds.filter((_, i) => i % 5 >= 2),
      pieces: laid.filter((piece) => !isMelted(piece)),
      shredsAbove: shreds.filter((_, i) => i % 5 < 2),
    },
    size,
  );
  yield;
  // Extras kommen erst nach dem Backen dazu und liegen deshalb über dem Käse.
  const leaves = splashes.flatMap(({ pieces }) => pieces);
  const topping = leaves.length ? yield* draw({ pieces: leaves }, size) : null;
  // Was nach dem ersten Blatt kommt, liegt auch auf den Blättern.
  const later = splashes.slice(splashes.findIndex(({ kind }) => isSprig(kind)) + 1).filter(({ kind }) => !isSprig(kind));
  if (topping && later.length) {
    const over = yield* drawSeason(later, size);
    const { color, height } = topping;
    for (let p = 0; p < color.length; p += 4) {
      if (color[p + 3]! < 8) continue;
      const [oily, bit] = [(over.oil[p + 3]! / 255) * 0.74, over.bits[p + 3]! / 255];
      if (!oily && !bit) continue;
      for (let c = 0; c < 3; c++) {
        color[p + c]! += (over.oil[p + c]! - color[p + c]!) * oily;
        color[p + c]! += (over.bits[p + c]! - color[p + c]!) * bit;
      }
      height[p]! += 18 * Math.max(oily, bit);
    }
  }
  yield;
  const above = yield* heightsOf(load);
  const season = splashes.length ? yield* drawSeason(splashes, size) : null;
  let wet: Float32Array | null = null;
  if (season) {
    const mask = new Float32Array(size * size);
    for (let i = 0; i < mask.length; i++) mask[i] = season.oil[i * 4 + 3]! / 255;
    wet = yield* blur(mask, size, 0.9 * scale);
  }
  const extra = topping && (yield* heightsOf(topping));
  yield;
  const rounded = yield* blur(above, size, 1.1 * scale);
  const broad = cover || puddles ? yield* blur(above, size, 2.6 * scale) : rounded;
  const gaps = yield* distanceToCuts(ground, cuts);
  yield;

  // Erst die Höhe von allem, daraus ergeben sich Neigung und Schatten.
  const heights = new Float32Array(size * size);
  const melted = new Float32Array(size * size);
  const white = puddles && new Float32Array(size * size);
  for (let row = 0; row < size; row++) {
    if (row % ROWS === 0) yield;
    for (let i = row * size; i < (row + 1) * size; i++) {
      if (away[i]! > CRUST_RADIUS) continue;
      const side = across[i]!;
      const crust = crustAt(side);
      const base =
        side > 0
          ? 15 * Math.sqrt(crust) * (0.9 + coarse[i]! * 0.2) + medium[i]! * 1.6 * crust
          : medium[i]! * 1.3 + (sauced ? swirl[i]! * 0.42 : 0);
      const floor = base + fine[i]! * 0.16;
      let here = floor + rounded[i]! * 0.45 + above[i]! * 0.55;
      const depth = cover ? meltAt(ground, i, cover, broad[i]!) : 0;
      if (cover && depth > 0) {
        melted[i] = depth;
        const bubble = smooth(0.55, 0.8, blister[i]!) * 1.3;
        here =
          floor +
          Math.max(rounded[i]! * 0.3, broad[i]! * 0.8) +
          (cover.thick + bubble + medium[i]! * 1.5 + fine[i]! * 0.12) * depth;
      }
      if (white) {
        const curd = (white[i] = mozzarellaAt(ground, i, puddles![i]!, broad[i]!));
        const bubble = smooth(0.55, 0.8, blister[i]!) * 1.2;
        const top =
          floor +
          Math.max(rounded[i]! * 0.3, broad[i]! * 0.8) +
          (4 + bubble + medium[i]! * 0.7) * curd;
        if (curd > 0) here = Math.max(here, top);
      }
      if (season) here += wet![i]! * 2.1 + (season.bits[i * 4 + 3]! / 255) * 2;
      if (gaps) here *= 0.35 + 0.65 * smooth(0.6, 4.4, gaps[i]!);
      if (extra) here += extra[i]! * 1.15;
      heights[i] = here;
    }
  }
  const wide = yield* blur(heights, size, 3.4 * scale);

  const pixels = new Uint8ClampedArray(size * size * 4);
  const [sauceR, sauceG, sauceB] = rgb(baked.sauce);
  const [darkR, darkG, darkB] = rgb(baked.sauceDark);
  const step = Math.max(1, Math.round(scale * 0.5));
  const slope = (0.3 / step) * scale;
  // Von dort fällt der Schatten hierher.
  const shadowFrom = Math.round(3 * scale) * size + Math.round(2.2 * scale);
  const margin = step + 1;
  for (let row = margin; row < size - margin; row++) {
    if (row % ROWS === 0) yield;
    for (let i = row * size + margin; i < (row + 1) * size - margin; i++) {
      if (away[i]! > CRUST_RADIUS + 1) continue;
      const height = heights[i]!;
      const nx = (heights[i - step]! - heights[i + step]!) * slope;
      const ny = (heights[i - step * size]! - heights[i + step * size]!) * slope;
      const unit = 1 / Math.sqrt(nx * nx + ny * ny + 1);
      const light = Math.max(0, (LIGHT.x * nx + LIGHT.y * ny + LIGHT.z) * unit);
      const shine = Math.max(0, (SHINE.x * nx + SHINE.y * ny + SHINE.z) * unit);

      const side = across[i]!;
      const spot = blister[i]!;
      let r: number;
      let g: number;
      let b: number;
      let gloss: number;
      let depth = 1;
      if (side > 0 || !sauced) {
        const crust = side > 0 ? crustAt(side) : 0;
        const tone =
          baked.dough * (0.55 + crust * 0.55) +
          (coarse[i]! - 0.5) * 0.2 * (0.25 + baked.dough) +
          (fine[i]! - 0.5) * 0.06 +
          (smooth(0.46, 0.84, spot) * 0.62 + smooth(0.7, 0.86, spot) * 0.5) *
            baked.spots *
            (0.3 + crust * 0.7) +
          (raw ? 0 : smooth(0.16, 0, side) * 0.1);
        const at = rampAt(tone);
        const seam = sauced ? smooth(0.1, 0, side) * 0.55 : 0;
        r = DOUGH[at]! + (darkR - DOUGH[at]!) * seam;
        g = DOUGH[at + 1]! + (darkG - DOUGH[at + 1]!) * seam;
        b = DOUGH[at + 2]! + (darkB - DOUGH[at + 2]!) * seam;
        gloss = raw ? 0.1 : 0.2 * baked.gloss;
      } else {
        const tone = Math.min(
          1,
          medium[i]! * 0.55 + fine[i]! * 0.45 + smooth(-0.12, 0, side) * 0.45,
        );
        const pulp = smooth(0.62, 0.8, fine[i]!) * 0.4;
        r = sauceR + (darkR - sauceR) * tone;
        g = sauceG + (darkG - sauceG) * tone;
        b = sauceB + (darkB - sauceB) * tone;
        r += (255 - r) * pulp * 0.4;
        g += (120 - g) * pulp;
        b += (60 - b) * pulp;
        gloss = baked.gloss;
      }

      const p = i * 4;
      const solid = load.color[p + 3]! / 255;
      if (solid > 0.02) {
        let fr = load.color[p]!;
        let fg = load.color[p + 1]!;
        let fb = load.color[p + 2]!;
        if (!raw) {
          // Geröstet: insgesamt wärmer, an den Kanten dunkel.
          const edge =
            Math.max(0, 1 - above[i]! / 4.6) * 0.75 + smooth(0.42, 0.72, spot) * 0.55 + 0.26;
          const roast = stage === 'burnt' ? 0.86 : Math.min(0.9, baked.dough * edge * 1.7);
          const warm = baked.dough * 0.8;
          const black = stage === 'burnt' ? 0.4 : 1;
          fr = (fr + (128 - fr) * roast) * black;
          fg = (fg + (52 - fg) * roast) * (1 - warm * 0.24) * black;
          fb = (fb + (14 - fb) * roast) * (1 - warm) * black;
        }
        r += (fr - r) * solid;
        g += (fg - g) * solid;
        b += (fb - b) * solid;
        gloss += ((raw ? 0.42 : 0.5 * baked.gloss + 0.12) - gloss) * solid;
      }

      const melt = melted[i]!;
      if (cover && melt > 0) {
        const sheer = cover.sheer * solid * smooth(0.8, 0.25, medium[i]!) * smooth(1, 5, above[i]!);
        const opaque = smooth(0, 0.3, melt) * (0.66 + 0.34 * smooth(0.3, 0.95, melt)) * (1 - sheer);
        const bubble =
          (smooth(0.52, 0.86, spot) * 0.75 + smooth(0.68, 0.8, spot) * 0.45) * smooth(0.6, 1, melt);
        const at = rampAt(
          baked.cheese +
            (1 - smooth(0.2, 0.95, melt)) * 0.3 +
            (medium[i]! - 0.5) * 0.2 +
            bubble * baked.blisters * (0.7 + fine[i]! * 0.6),
        );
        r += (CHEESE[at]! - r) * opaque;
        g += (CHEESE[at + 1]! - g) * opaque;
        b += (CHEESE[at + 2]! - b) * opaque;
        gloss += ((0.5 * baked.gloss + 0.2) * (1 - bubble * 0.6) - gloss) * opaque;
        const drop =
          stage === 'burnt' ? 0 : smooth(0.7, 0.78, oil[i]!) * smooth(0.7, 1, melt) * 0.6;
        r += (244 - r) * drop;
        g += (128 - g) * drop;
        b += (24 - b) * drop;
        gloss += drop * 0.5;
        // Käse streut das Licht, Schatten sind weicher.
        depth = 1 - opaque * 0.34;
      }

      const curd = white ? white[i]! : 0;
      if (curd > 0) {
        const opaque = smooth(0, 0.35, curd) * (0.72 + 0.28 * smooth(0.3, 0.95, curd));
        const bubble =
          (smooth(0.44, 0.84, spot) * 0.85 + smooth(0.66, 0.8, spot) * 0.4) * smooth(0.45, 1, curd);
        const at = rampAt(
          (stage === 'burnt' ? 0.93 : 0.04 + baked.cheese * 0.7) +
            (1 - smooth(0.15, 0.95, curd)) * 0.3 +
            (medium[i]! - 0.5) * 0.12 +
            bubble * baked.blisters * (0.7 + fine[i]! * 0.6),
        );
        r += (MOZZARELLA[at]! - r) * opaque;
        g += (MOZZARELLA[at + 1]! - g) * opaque;
        b += (MOZZARELLA[at + 2]! - b) * opaque;
        gloss += ((0.5 * baked.gloss + 0.24) * (1 - bubble * 0.6) - gloss) * opaque;
        depth = Math.min(depth, 1 - opaque * 0.3);
      }

      if (season) {
        const oily = season.oil[p + 3]! / 255;
        if (oily > 0) {
          const sheer = oily * 0.74;
          r += (season.oil[p]! - r) * sheer;
          g += (season.oil[p + 1]! - g) * sheer;
          b += (season.oil[p + 2]! - b) * sheer;
          gloss += (1.05 - gloss) * oily;
          depth += (0.55 - depth) * oily;
        }
        const bit = season.bits[p + 3]! / 255;
        if (bit > 0) {
          r += (season.bits[p]! - r) * bit;
          g += (season.bits[p + 1]! - g) * bit;
          b += (season.bits[p + 2]! - b) * bit;
          gloss += (0.25 - gloss) * bit * 0.8;
        }
      }

      let visible = Math.min(1, Math.max(0, (CRUST_RADIUS + 0.5 - away[i]!) * scale));
      const gap = gaps ? gaps[i]! : FIELD;
      if (gap < 4) {
        // An der Schnittkante sieht man in den hellen Teig.
        const crumb = smooth(3, 1.4, gap) * (side > 0 ? 0.85 : 0.5);
        r += (250 - r) * crumb;
        g += ((side > 0 ? 218 : 176) - g) * crumb;
        b += ((side > 0 ? 150 : 84) - b) * crumb;
        visible *= smooth(GAP - 0.4, GAP + 0.4, gap);
      }
      if (topping) {
        const cut = topping.color[p + 3]! / 255;
        r += (topping.color[p]! - r) * cut;
        g += (topping.color[p + 1]! - g) * cut;
        b += (topping.color[p + 2]! - b) * cut;
        gloss += (0.34 - gloss) * cut;
        depth += (1 - depth) * cut;
      }

      // Schatten, wo links oben etwas Höheres liegt, und in Mulden.
      const shadow = Math.min(
        0.5,
        Math.max(0, ((i >= shadowFrom ? wide[i - shadowFrom]! : 0) - height) * 0.056),
      );
      const hollow = Math.min(0.3, Math.max(0, (wide[i]! - height) * 0.09));
      const lit =
        (1 + (0.6 + 0.565 * light - 1) * (0.55 + 0.45 * depth)) * (1 - shadow) * (1 - hollow);
      // Dunkles wird wärmer statt grau.
      const warm = Math.min(1, lit);
      const s8 = shine ** 8;
      const glint = (s8 ** 5 * 0.85 + s8 * 0.1) * gloss * 255 * (1 - shadow * 1.6);
      pixels[p] = r * lit * (1 + (shadow + hollow) * 0.15) + glint;
      pixels[p + 1] = g * lit * (0.72 + 0.28 * warm) + glint * 0.96;
      pixels[p + 2] = b * lit * (0.45 + 0.55 * warm) + glint * 0.84;
      pixels[p + 3] = visible * 255;
    }
  }
  return pixels;
}

/** Einzelne Stücke ohne Pizza darunter, im selben Licht. */
export function* paintLoose(
  layer: Layer,
  size: number,
  field: number,
): Steps<Uint8ClampedArray<ArrayBuffer>> {
  const scale = size / field;
  const heights = yield* heightsOf(layer);
  const soft = yield* blur(heights, size, 1);
  const wide = yield* blur(heights, size, 3.5 * scale);
  const pixels = new Uint8ClampedArray(size * size * 4);
  const step = Math.max(1, Math.round(scale * 0.5));
  const slope = (0.3 / step) * scale;
  const inside = (value: number) => Math.min(size - 1, Math.max(0, value));
  for (let row = 0; row < size; row++) {
    if (row % ROWS === 0) yield;
    for (let column = 0; column < size; column++) {
      const at = (x: number, y: number) => inside(row + y) * size + inside(column + x);
      const i = at(0, 0);
      const p = i * 4;
      if (layer.color[p + 3] === 0) continue;
      const nx = (soft[at(-step, 0)]! - soft[at(step, 0)]!) * slope;
      const ny = (soft[at(0, -step)]! - soft[at(0, step)]!) * slope;
      const unit = 1 / Math.sqrt(nx * nx + ny * ny + 1);
      const light = Math.max(0, (LIGHT.x * nx + LIGHT.y * ny + LIGHT.z) * unit);
      const shine = Math.max(0, (SHINE.x * nx + SHINE.y * ny + SHINE.z) * unit);
      const lower = wide[at(-Math.round(1.5 * scale), -Math.round(2 * scale))]! - heights[i]!;
      const lit = (0.6 + 0.565 * light) * (1 - Math.min(0.35, Math.max(0, lower * 0.07)));
      const warm = Math.min(1, lit);
      const glint = shine ** 36 * 75;
      pixels[p] = layer.color[p]! * lit + glint;
      pixels[p + 1] = layer.color[p + 1]! * lit * (0.72 + 0.28 * warm) + glint;
      pixels[p + 2] = layer.color[p + 2]! * lit * (0.45 + 0.55 * warm) + glint * 0.85;
      pixels[p + 3] = layer.color[p + 3]!;
    }
  }
  return pixels;
}
