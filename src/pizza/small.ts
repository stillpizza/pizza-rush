import { GARNISHES, INGREDIENTS, type Garnish, type Ingredient } from '../core/ingredients';
import { seededRandom } from '../core/random';
import { SHAPES, type Piece, type PieceKind, type Shred } from '../core/spread';
import { BOWL_SIZE } from '../core/stock';
import { castShadow, createCanvas, toCanvas, view, type Angle, type Picture } from './canvas';
import { paintLoose, paintPizza, sideColor, type Recipe } from './paint';
import { createGround, finish } from './relief';
import { drawLoad, type Load } from './shapes';

/** Kleine Bilder, die einmal beim Start gemalt werden, damit sie zur Pizza passen. */
export type PaintedName =
  | Garnish
  | `cut-${Ingredient}`
  | `portion-${Ingredient}`
  | `heap-${Ingredient}-${number}`
  | `heap-${Garnish}`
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
 * Stücke auf einem Haufen. Er wächst nach außen, und in jeder Portion fällt ein Stück in die Mitte.
 *
 * @param reach wie weit er reicht, wenn `total` Stücke liegen
 */
function pileOfPieces(kind: PieceKind, count: number, reach: number, total = count): Piece[] {
  const random = seededRandom(kind.length * 7 + 5);
  return Array.from({ length: count }, (_, i) => {
    const grown = Math.sqrt((Math.floor(i / PER_PORTION) + 1) / (total / PER_PORTION));
    const widest = reach * (0.24 + 0.76 * grown);
    const away = widest * (i % PER_PORTION === 0 ? 0.25 : 0.6 + random() * 0.4);
    const angle = i * 2.39996 + random() * 0.8;
    return piece(kind, i % SHAPES, {
      x: Math.cos(angle) * away,
      y: Math.sin(angle) * away * 0.9,
      turn: random() * Math.PI * 2,
    });
  });
}

/** Was bei so vielen Portionen in der Schale liegt. */
export const loadOf = (kind: Ingredient, portions: number): Load =>
  kind === 'cheese'
    ? {
        shredsAbove: pileOfShreds(
          SHREDS_PER_PORTION * portions,
          52,
          4,
          SHREDS_PER_PORTION * BOWL_SIZE,
        ),
      }
    : { pieces: pileOfPieces(kind, PER_PORTION * portions, 40, PER_PORTION * BOWL_SIZE) };

/** Was davon auch klein auf dem Zettel zu erkennen ist, und wie groß das Feld darum ist. */
const symbolOf = (kind: Ingredient): [Load, field: number] =>
  kind === 'cheese'
    ? [{ shredsAbove: pileOfShreds(13, 9, 9) }, 38]
    : [{ pieces: [piece(kind, 0, { turn: kind === 'bacon' ? -0.4 : 0 })] }, 45];

/** @param pixels Bildpunkte je Punkt des Spielfelds */
export function* paintSmall(pixels: number): Generator<[PaintedName, Picture]> {
  /** Stücke ohne Pizza darunter, `size` Punkte breit. */
  const loose = (load: Load, size: number, field: number): Picture => {
    const width = Math.max(1, Math.round(size * pixels));
    return toCanvas(finish(paintLoose(finish(drawLoad(load, width, field)), width, field)), width);
  };
  /** Eine Schale voll: am Rand abgeschnitten, oben liegt der Schatten der Kante. */
  const inBowl = (load: Load, { width, height }: typeof HEAP, field: number): Picture => {
    const side = Math.max(width, height);
    const [canvas, pen] = createCanvas(width * pixels, height * pixels);
    pen.scale(pixels, pixels);
    pen.beginPath();
    pen.roundRect(0, 0, width, height, 10);
    pen.clip();
    castShadow(pen, pixels * 0.5, 4);
    pen.drawImage(loose(load, side, field), (width - side) / 2, (height - side) / 2, side, side);
    castShadow(pen, 0, 0);
    const rim = pen.createLinearGradient(0, 0, 0, 13);
    rim.addColorStop(0, 'rgba(0,0,0,.5)');
    rim.addColorStop(1, 'rgba(0,0,0,0)');
    pen.globalCompositeOperation = 'source-atop';
    pen.fillStyle = rim;
    pen.fillRect(0, 0, width, 13);
    return canvas;
  };

  for (const kind of INGREDIENTS) {
    const [symbol, field] = symbolOf(kind);
    yield [`cut-${kind}`, loose(symbol, CUT_SIZE, field)];
    yield [`portion-${kind}`, loose(loadOf(kind, 1), PORTION_SIZE, PORTION_SIZE / IN_BOWL)];
    for (let portions = 1; portions <= BOWL_SIZE; portions++) {
      yield [
        `heap-${kind}-${portions}`,
        inBowl(loadOf(kind, portions), HEAP, HEAP.width / IN_BOWL),
      ];
    }
  }
  for (let shape = 0; shape < SHAPES; shape++) {
    for (const kind of [...INGREDIENTS, ...GARNISHES]) {
      const field = PIECE_FIELD[kind];
      const load =
        kind === 'cheese'
          ? { shredsAbove: pileOfShreds(10, 16, shape + 20) }
          : { pieces: [piece(kind, shape)] };
      yield [`piece-${kind}-${shape}`, loose(load, field, field)];
    }
  }

  const sprigs: Record<Garnish, readonly Piece[]> = {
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
  const inGarnishBowl: Record<Garnish, number> = { basil: 16, rocket: 20, parmesan: 32 };
  for (const kind of GARNISHES) {
    yield [kind, loose({ pieces: sprigs[kind] }, GARNISH_SIZE, 60)];
    const count = inGarnishBowl[kind];
    yield [`heap-${kind}`, inBowl({ pieces: pileOfPieces(kind, count, 44) }, GARNISH_HEAP, 104)];
  }

  const size = Math.max(48, Math.round(ICON_SIZE * pixels));
  const ground = finish(createGround(size));
  const pizza = (recipe: Recipe, angle: Omit<Angle, 'width'>) =>
    view(
      toCanvas(finish(paintPizza(ground, recipe, drawLoad)), size),
      { ...angle, width: ICON_SIZE },
      sideColor(recipe.stage),
      pixels,
    );
  const plain: Recipe = { stage: 'raw', sauced: true, toppings: ['tomato', 'mushroom'] };
  yield ['icon-prep', pizza(plain, { squash: 0.62, edge: 3 })];
  const ready: Recipe = { ...plain, stage: 'classic', cuts: [30, 90, 150], garnishes: ['basil'] };
  yield ['icon-finish', pizza(ready, { squash: 1, edge: 0 })];
}
