import type { Point } from './flight';
import { isSprig, type Garnish, type Ingredient, type Sprig } from './ingredients';
import { seededRandom } from './random';

/** Radius der Pizza bis zum Teigrand und Radius der Sauce. Alle Maße hier gelten ab der Mitte. */
export const CRUST_RADIUS = 146;
export const SAUCE_RADIUS = 119;

/** Alles, was in einzelnen Stücken auf der Pizza liegt. Käse wird gerieben. */
export type PieceKind = Exclude<Ingredient, 'cheese'> | Sprig;
/** Von jedem Stück gibt es so viele Formen. */
export const SHAPES = 3;

export interface Piece extends Point {
  readonly kind: PieceKind;
  /** Drehung im Bogenmaß. */
  readonly turn: number;
  readonly size: number;
  readonly shape: number;
}

/** Ein Raspel Käse. */
export interface Shred extends Point {
  readonly turn: number;
  /** Halbe Länge. */
  readonly length: number;
  readonly bend: number;
  /** Heller oder dunkler, 0 bis 1. */
  readonly tone: number;
}

const FULL_TURN = Math.PI * 2;
const at = (degrees: number, distance: number): Point => {
  const angle = (degrees * Math.PI) / 180;
  return { x: Math.cos(angle) * distance, y: Math.sin(angle) * distance };
};

/** Richtung der ersten Scheibe außen, je Portion. Zwei weitere liegen um je ein Drittel gedreht. */
const OUTER = [-12, 48, 18, 78, 3, 63, 33, 93];
/** Richtung der Scheibe weiter innen. */
const INNER = [200, 20, 290, 110, 155, 335, 245, 65];

/** Die vier Plätze einer Portion: drei außen und einer innen. Ab der fünften füllen sie die Lücken. */
function spotsOf(index: number): [direction: number, distance: number][] {
  const [outer, inner] = index < 4 ? [93, 38] : [72, 58];
  const first = OUTER[index % OUTER.length]!;
  return [
    ...[0, 120, 240].map((step): [number, number] => [first + step, outer]),
    [INNER[index % INNER.length]!, inner],
  ];
}

/** Zeigen mit dem Stiel grob nach innen. Alles andere liegt beliebig. */
const STEMMED: ReadonlySet<Ingredient> = new Set<Ingredient>(['mushroom', 'broccoli']);

/**
 * Kleine Stücke liegen einzeln verstreut statt auf den vier Plätzen: so viele je Portion, und so weit reicht
 * eines höchstens von seiner Mitte.
 */
const SCATTERED = { corn: { count: 36, reach: 8.5 }, olive: { count: 12, reach: 12.5 } } as const;
type Scattered = keyof typeof SCATTERED;

const isScattered = (kind: Ingredient): kind is Scattered => kind in SCATTERED;

/** An so vielen Stellen seines Felds sucht jedes kleine Stück nach der größten Lücke. */
const TRIES = 16;

/**
 * Jedes Stück bekommt ein gleich großes Feld der Pizza, so entstehen weder Haufen noch Löcher.
 *
 * @param before alle kleinen Stücke, die schon liegen. Ihnen weicht es innerhalb seines Felds aus.
 */
function scatter(kind: Scattered, before: readonly Piece[]): Piece[] {
  const { count, reach } = SCATTERED[kind];
  const random = seededRandom(before.length * 13 + 7);
  const widest = SAUCE_RADIUS - 1 - reach;
  const field = widest / Math.sqrt(count);
  const turned = random() * 360;
  const pieces: Piece[] = [];
  const lying = [...before];
  for (let i = 0; i < count; i++) {
    const middle = at(turned + i * 137.5, Math.sqrt((i + 0.5) / count) * widest);
    let best = middle;
    let most = -Infinity;
    for (let attempt = 0; attempt < TRIES; attempt++) {
      const step = at(random() * 360, Math.sqrt(random()) * field * 0.65);
      const spot = { x: middle.x + step.x, y: middle.y + step.y };
      if (Math.hypot(spot.x, spot.y) > widest) continue;
      let room = Infinity;
      for (const other of lying) {
        const { reach: around } = SCATTERED[other.kind as Scattered];
        // Hier zählt jede Mikrosekunde, `Math.hypot` wäre viel langsamer.
        const away = Math.sqrt((spot.x - other.x) ** 2 + (spot.y - other.y) ** 2) - around;
        // Gleiche sollen weiter auseinander liegen als verschiedene.
        room = Math.min(room, other.kind === kind ? away * 0.5 : away);
      }
      if (room > most) [best, most] = [spot, room];
    }
    const piece: Piece = {
      kind,
      ...best,
      turn: random() * FULL_TURN,
      size: 1.1 + random() * 0.2,
      shape: i % SHAPES,
    };
    pieces.push(piece);
    lying.push(piece);
  }
  return pieces;
}

/** Lücken zu suchen dauert, und jede Pizza wird oft gemalt. Der Schlüssel ist, was in welcher Folge liegt. */
const known = new Map<string, readonly Piece[]>();

function portionOf(kind: Exclude<Ingredient, 'cheese' | Scattered>, index: number): Piece[] {
  const random = seededRandom(index * 31 + 17);
  const spread = (width: number) => (random() - 0.5) * width;
  const shape = () => Math.floor(random() * SHAPES);
  if (kind === 'bacon') {
    // Zwei Streifen nebeneinander je Platz.
    return spotsOf(index).flatMap(([direction, distance]) =>
      [90, 270].map((side) => {
        const [center, beside] = [
          at(direction, distance),
          at(direction + side + spread(30), 9 + random() * 3),
        ];
        return {
          kind,
          x: center.x + beside.x,
          y: center.y + beside.y,
          turn: (direction * Math.PI) / 180 + spread(1.3),
          size: 1 + random() * 0.12,
          shape: shape(),
        };
      }),
    );
  }
  return spotsOf(index).map(([direction, distance]) => ({
    kind,
    ...at(direction + spread(9), distance + spread(7)),
    turn: STEMMED.has(kind)
      ? ((direction + 90) * Math.PI) / 180 + spread(1.6)
      : random() * FULL_TURN,
    size: 1.2 + random() * 0.12,
    shape: shape(),
  }));
}

/**
 * Alle Stücke in der Reihenfolge, in der sie aufgelegt wurden, je Portion eine Liste. Eine neue
 * Portion verschiebt nichts, was schon liegt.
 */
export function spreadToppings(toppings: readonly Ingredient[]): Piece[][] {
  let index = 0;
  const scattered: Piece[] = [];
  let key = '';
  return toppings.map((kind) => {
    if (kind === 'cheese') return [];
    if (!isScattered(kind)) return portionOf(kind, index++);
    key += `${kind} `;
    const pieces = known.get(key) ?? scatter(kind, scattered);
    known.set(key, pieces);
    scattered.push(...pieces);
    return [...pieces];
  });
}

const SHREDS = 120;

/** Geriebener Käse, je Portion Käse eine Liste. */
export function spreadCheese(portions: number): Shred[][] {
  return Array.from({ length: portions }, (_, portion) => {
    const random = seededRandom(portion * 53 + 5);
    return Array.from({ length: SHREDS }, (_, i) => ({
      ...at(i * 137.5 + portion * 40, Math.sqrt((i + 0.5) / SHREDS) * 110 + (random() - 0.5) * 9),
      turn: random() * FULL_TURN,
      length: 5 + random() * 5,
      bend: (random() - 0.5) * 7,
      tone: random(),
    }));
  });
}

const SPRIGS: Record<Sprig, number> = { basil: 7, rocket: 11, parmesan: 13 };

/** Jedes Extra hat eigene Plätze, damit auch zwei nebeneinander zu erkennen sind. */
export function spreadGarnishes(garnishes: readonly Garnish[]): Piece[][] {
  return garnishes.map((kind, index) => {
    if (!isSprig(kind)) return [];
    const random = seededRandom(index * 11 + kind.length * 5 + 2);
    const count = SPRIGS[kind];
    return Array.from({ length: count }, (_, i) => ({
      kind,
      ...at(i * 137.5 + index * 63 + 29, Math.sqrt((i + 0.35) / count) * 98),
      turn: random() * FULL_TURN,
      size: 0.92 + random() * 0.2,
      shape: i % SHAPES,
    }));
  });
}
