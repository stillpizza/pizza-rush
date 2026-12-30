import { INGREDIENTS, SPRIGS, type Ingredient, type Sprig } from '../core/ingredients';
import { START_PORTIONS } from '../core/plan';
import { seededRandom } from '../core/random';
import { SHAPES, type Piece, type PieceKind, type Shred } from '../core/spread';
import { BOWL_SIZE } from '../core/stock';
import { scatter, type Strewn } from '../core/strew';
import {
  castShadow,
  createCanvas,
  release,
  toCanvas,
  view,
  type Angle,
  type Picture,
} from './canvas';
import { paintLoose, paintPizza, sideColor, type Recipe } from './paint';
import { createGround, type Steps } from './relief';
import { drawLoad, type Load } from './shapes';

/** Kleine Bilder, die einmal gemalt werden, damit sie zur Pizza passen. */
export type PaintedName =
  | Sprig
  | `cut-${Ingredient}`
  | `portion-${Ingredient}`
  | `heap-${Ingredient}-${number}`
  | `heap-${Sprig}`
  | `piece-${PieceKind | 'cheese'}-${number}`
  | `icon-${'prep' | 'finish'}`;

/** Füllung einer Schale, in Punkten. */
const HEAP = { width: 78, height: 71 };
const GARNISH_HEAP = { width: 56, height: 57 };
const PORTION_SIZE = 64;
const GARNISH_SIZE = 40;
/** Eine geschnittene Zutat als Symbol auf Zetteln und in leeren Schalen. */
const CUT_SIZE = 44;
const ICON_SIZE = 52;

/** Punkte je Maß der Verteilung: In der Schale liegen die Stücke etwas kleiner als auf der Pizza. */
const IN_BOWL = 0.8;
/** So viele Stücke oder Raspel hat eine Portion in der Schale. */
const PER_PORTION = 4;
const SHREDS_PER_PORTION = 26;

/**
 * Von Kleinem liegt mehr in der Schale. Ein Stück allein wäre auf dem Zettel nicht zu erkennen, deshalb
 * zeigt das Symbol ein paar davon.
 */
const TINY: Partial<Record<PieceKind, { perPortion: number; symbol: readonly Partial<Piece>[] }>> =
  {
    corn: {
      perPortion: 18,
      symbol: [
        { x: -11, y: -8, turn: 0.6 },
        { x: 0.5, y: -13, turn: 2.1 },
        { x: 11.5, y: -7, turn: 3.7 },
        { x: -13.5, y: 4, turn: 5.2 },
        { x: -1.5, y: -1, turn: 1.2 },
        { x: 9, y: 4.5, turn: 0.2 },
        { x: -5.5, y: 12, turn: 4.4 },
        { x: 5, y: 15, turn: 2.8 },
      ],
    },
    olive: {
      perPortion: 9,
      symbol: [
        { x: -9, y: -7, turn: 0.4 },
        { x: 9.8, y: -4.5, turn: 1.9 },
        { x: -1, y: 10.5, turn: 2.7 },
      ],
    },
  };

/** Platz für ein einzelnes Stück samt Drehung, im Maß der Verteilung. */
const PIECE_FIELD: Record<PieceKind | 'cheese', number> = {
  tomato: 42,
  mushroom: 46,
  bacon: 48,
  cheese: 48,
  salami: 44,
  pepper: 46,
  onion: 46,
  broccoli: 46,
  corn: 18,
  olive: 26,
  eggplant: 46,
  mozzarella: 46,
  basil: 64,
  rocket: 72,
  parmesan: 54,
};

const piece = (kind: PieceKind, shape: number, spot: Partial<Piece> = {}): Piece => ({
  kind,
  shape,
  x: 0,
  y: 0,
  turn: 0,
  size: 1,
  ...spot,
});

/** Raspel auf einem Haufen, außen kommen die letzten dazu. */
function pileOfShreds(count: number, reach: number, seed: number, total = count): Shred[] {
  const random = seededRandom(seed);
  return Array.from({ length: count }, (_, i) => {
    const away = Math.sqrt((i + 0.5) / total) * reach;
    const angle = i * 2.39996 + random();
    return {
      x: Math.cos(angle) * away,
      y: Math.sin(angle) * away * 0.92,
      turn: random() * Math.PI * 2,
      length: 5 + random() * 5,
      bend: (random() - 0.5) * 7,
      tone: random(),
    };
  });
}

/**
 * Stücke auf einem Haufen. Er wächst nach außen, und in jeder Portion fällt etwas in die Mitte.
 *
 * @param reach wie weit er reicht, wenn `total` Stücke liegen
 */
function pileOfPieces(kind: PieceKind, count: number, reach: number, total = count): Piece[] {
  const random = seededRandom(kind.length * 7 + 5);
  const tiny = TINY[kind];
  const perPortion = tiny?.perPortion ?? PER_PORTION;
  return Array.from({ length: count }, (_, i) => {
    const grown = Math.sqrt((Math.floor(i / perPortion) + 1) / (total / perPortion));
    const widest = reach * (0.24 + 0.76 * grown);
    const away =
      widest *
      (tiny ? Math.sqrt(random()) * 1.1 : i % PER_PORTION === 0 ? 0.25 : 0.6 + random() * 0.4);
    const angle = i * 2.39996 + random() * 0.8;
    return piece(kind, i % SHAPES, {
      x: Math.cos(angle) * away,
      y: Math.sin(angle) * away * 0.9,
      turn: random() * Math.PI * 2,
    });
  });
}

/** Was bei so vielen Portionen in der Schale liegt. */
export function loadOf(kind: Ingredient, portions: number): Load {
  if (kind === 'cheese') {
    const all = SHREDS_PER_PORTION * BOWL_SIZE;
    return { shredsAbove: pileOfShreds(SHREDS_PER_PORTION * portions, 52, 4, all) };
  }
  const count = TINY[kind]?.perPortion ?? PER_PORTION;
  return { pieces: pileOfPieces(kind, count * portions, 40, count * BOWL_SIZE) };
}

/** Was davon auch klein auf dem Zettel zu erkennen ist, und wie groß das Feld darum ist. */
function symbolOf(kind: Ingredient): [Load, field: number] {
  if (kind === 'cheese') return [{ shredsAbove: pileOfShreds(13, 9, 9) }, 38];
  const spots = TINY[kind]?.symbol ?? [{ turn: kind === 'bacon' ? -0.4 : 0 }];
  return [{ pieces: spots.map((spot, i) => piece(kind, i % SHAPES, spot)) }, 45];
}

const SPRIG_SYMBOLS: Record<Sprig, readonly Piece[]> = {
  basil: [
    piece('basil', 0, { x: 7, y: -7, turn: -0.95, size: 0.92 }),
    piece('basil', 1, { x: -5, y: 8, turn: 0.45 }),
  ],
  rocket: [
    piece('rocket', 0, { x: 8, y: -2, turn: -1.25, size: 0.92 }),
    piece('rocket', 1, { x: -7, y: 3, turn: -2.0, size: 0.92 }),
  ],
  parmesan: [
    piece('parmesan', 0, { x: 5, y: -10, turn: -0.5, size: 1.1 }),
    piece('parmesan', 1, { x: -9, y: 5, turn: 0.5, size: 1.1 }),
    piece('parmesan', 2, { x: 10, y: 11, turn: -0.2 }),
  ],
};
const IN_GARNISH_BOWL: Record<Sprig, number> = { basil: 16, rocket: 20, parmesan: 32 };

const PLAIN: Recipe = { stage: 'raw', sauced: true, toppings: ['tomato', 'mushroom'] };
const READY: Recipe = {
  ...PLAIN,
  stage: 'classic',
  cuts: [30, 90, 150],
  strewn: [wholePortion('basil')],
};

/** Eine Portion, die schon überall auf der Pizza liegt. */
function wholePortion(kind: Sprig): Strewn {
  const { stroke, path } = scatter(kind);
  for (const point of path) stroke.to(point);
  return stroke;
}

/**
 * Alle kleinen Bilder, noch ungemalt. Vorne steht, was der Tresen gleich zeigt, dann in der Reihenfolge,
 * in der ein Spiel sie braucht.
 *
 * @param pixels Bildpunkte je Punkt des Spielfelds
 */
export function smallPictures(pixels: number): Map<PaintedName, Steps<Picture>> {
  /** Stücke ohne Pizza darunter, `size` Punkte breit. */
  function* loose(load: Load, size: number, field: number): Steps<Picture> {
    const width = Math.max(1, Math.round(size * pixels));
    const layer = yield* drawLoad(load, width, field);
    return toCanvas(yield* paintLoose(layer, width, field), width);
  }
  /** Eine Schale voll: am Rand abgeschnitten, oben liegt der Schatten der Kante. */
  function* inBowl(load: Load, { width, height }: typeof HEAP, field: number): Steps<Picture> {
    const side = Math.max(width, height);
    const filling = yield* loose(load, side, field);
    const [canvas, pen] = createCanvas(width * pixels, height * pixels);
    pen.scale(pixels, pixels);
    pen.beginPath();
    pen.roundRect(0, 0, width, height, 10);
    pen.clip();
    castShadow(pen, pixels * 0.5, 4);
    pen.drawImage(filling, (width - side) / 2, (height - side) / 2, side, side);
    release(filling);
    castShadow(pen, 0, 0);
    const rim = pen.createLinearGradient(0, 0, 0, 13);
    rim.addColorStop(0, 'rgba(0,0,0,.5)');
    rim.addColorStop(1, 'rgba(0,0,0,0)');
    pen.globalCompositeOperation = 'source-atop';
    pen.fillStyle = rim;
    pen.fillRect(0, 0, width, 13);
    return canvas;
  }
  function* pizza(recipe: Recipe, angle: Omit<Angle, 'width'>): Steps<Picture> {
    const size = Math.max(48, Math.round(ICON_SIZE * pixels));
    const top = toCanvas(yield* paintPizza(yield* createGround(size), recipe, drawLoad), size);
    const icon = view(top, { ...angle, width: ICON_SIZE }, sideColor(recipe.stage), pixels);
    release(top);
    return icon;
  }

  const pictures = new Map<PaintedName, Steps<Picture>>();
  pictures.set('icon-prep', pizza(PLAIN, { squash: 0.62, edge: 3 }));
  pictures.set('icon-finish', pizza(READY, { squash: 1, edge: 0 }));
  for (const kind of SPRIGS) {
    pictures.set(kind, loose({ pieces: SPRIG_SYMBOLS[kind] }, GARNISH_SIZE, 60));
    const pile = pileOfPieces(kind, IN_GARNISH_BOWL[kind], 44);
    pictures.set(`heap-${kind}`, inBowl({ pieces: pile }, GARNISH_HEAP, 104));
  }
  for (const kind of INGREDIENTS) {
    const [symbol, field] = symbolOf(kind);
    pictures.set(`cut-${kind}`, loose(symbol, CUT_SIZE, field));
  }

  const heaps = (portions: number) => {
    for (const kind of INGREDIENTS) {
      const load = loadOf(kind, portions);
      pictures.set(`heap-${kind}-${portions}`, inBowl(load, HEAP, HEAP.width / IN_BOWL));
    }
  };
  heaps(START_PORTIONS);
  for (const kind of INGREDIENTS) {
    const load = loadOf(kind, 1);
    pictures.set(`portion-${kind}`, loose(load, PORTION_SIZE, PORTION_SIZE / IN_BOWL));
  }
  for (let shape = 0; shape < SHAPES; shape++) {
    for (const kind of [...INGREDIENTS, ...SPRIGS]) {
      const field = PIECE_FIELD[kind];
      const load =
        kind === 'cheese'
          ? { shredsAbove: pileOfShreds(10, 16, shape + 20) }
          : { pieces: [piece(kind, shape)] };
      pictures.set(`piece-${kind}-${shape}`, loose(load, field, field));
    }
  }
  // Der erste Arbeitstag beginnt mit vollen Schalen.
  heaps(BOWL_SIZE);
  for (let portions = START_PORTIONS - 1; portions > 0; portions--) heaps(portions);
  for (let portions = START_PORTIONS + 1; portions < BOWL_SIZE; portions++) heaps(portions);
  return pictures;
}
