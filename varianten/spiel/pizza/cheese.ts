import type { Point } from '../core/flight';
import { SAUCE_RADIUS } from '../core/spread';
import { FIELD, smooth, type Ground, type Steps } from './relief';

/** Wie geschmolzener geriebener Käse liegt, je nach Zahl der Portionen. */
interface Cover {
  /** Ab diesem Wert im Muster liegt Käse. Je kleiner, desto mehr. */
  readonly from: number;
  /** Dicke in Punkten. */
  readonly thick: number;
  /** Wie sehr Zutaten herausragen. */
  readonly peek: number;
  /** Wie sehr sie durchscheinen. */
  readonly sheer: number;
}

const COVERS: readonly Cover[] = [
  { from: 0.505, thick: 2.4, peek: 0.12, sheer: 0.2 },
  { from: 0.37, thick: 3.4, peek: 0.092, sheer: 0.36 },
  { from: 0.265, thick: 4.4, peek: 0.09, sheer: 0.55 },
  { from: 0.235, thick: 5, peek: 0.082, sheer: 0.5 },
];

/** Ohne Käse gibt es keine Decke. Ab der vierten Portion wird sie kaum noch dichter. */
export const coverOf = (portions: number): Cover | null =>
  portions === 0 ? null : COVERS[Math.min(portions, COVERS.length) - 1]!;

/** Dicke von 0 bis 1: Vorne ist Geschmolzenes rund wie ein Tropfen, dahinter eben. */
function dropAt(flow: number, front: number): number {
  if (flow <= 0) return 0;
  const left = 1 - Math.min(1, flow / front);
  return Math.sqrt(1 - left * left);
}

/**
 * Wie viel geschmolzener geriebener Käse an dieser Stelle liegt: 0 heißt keiner, 1 volle Dicke.
 *
 * @param above Höhe der Zutat an dieser Stelle in Punkten
 */
export function meltAt(ground: Ground, i: number, cover: Cover, above: number): number {
  const inside = smooth(SAUCE_RADIUS + 3, SAUCE_RADIUS - 11, ground.inner[i]!);
  const bare = above * cover.peek;
  const flow =
    (ground.flow[i]! - cover.from) * 3 * inside -
    (1 - inside) * 0.9 -
    bare * (smooth(0.3, 0.72, ground.blister[i]!) * 1.3 + ground.medium[i]! * 0.9);
  return dropAt(flow, 0.42);
}

/** So weit zerläuft eine Scheibe Mozzarella etwa um ihre Mitte, an manchen Stellen auch weiter. */
const PUDDLE = 35;
const FARTHEST = 1.4;

/** Wohin Mozzarella von diesen Scheiben zerläuft: je näher an einer, desto höher der Wert. */
export function* puddlesOf(
  { size, coarse, medium }: Ground,
  slices: readonly Point[],
): Steps<Float32Array | null> {
  if (slices.length === 0) return null;
  const puddles = new Float32Array(size * size);
  const radius = (PUDDLE / FIELD) * size;
  for (const slice of slices) {
    const middleX = (slice.x / FIELD + 0.5) * size;
    const middleY = (slice.y / FIELD + 0.5) * size;
    const from = (middle: number) => Math.max(0, Math.floor(middle - radius * FARTHEST));
    const to = (middle: number) => Math.min(size, Math.ceil(middle + radius * FARTHEST));
    for (let y = from(middleY); y < to(middleY); y++) {
      for (let x = from(middleX); x < to(middleX); x++) {
        const i = y * size + x;
        const away =
          Math.hypot(x - middleX, y - middleY) / radius +
          (coarse[i]! - 0.5) * 0.62 +
          (medium[i]! - 0.5) * 0.1;
        puddles[i]! += smooth(1.02, 0.2, away);
      }
    }
    yield;
  }
  return puddles;
}

/**
 * Wie viel geschmolzener Mozzarella an dieser Stelle liegt, 0 bis 1.
 *
 * @param puddle Wert aus `puddlesOf` an dieser Stelle
 * @param above Höhe der Zutat an dieser Stelle in Punkten
 */
export function mozzarellaAt(ground: Ground, i: number, puddle: number, above: number): number {
  const inside = smooth(SAUCE_RADIUS + 5, SAUCE_RADIUS - 6, ground.inner[i]!);
  return dropAt((puddle - 0.26) * inside - above * 0.06 * (0.3 + ground.medium[i]!), 0.5);
}
