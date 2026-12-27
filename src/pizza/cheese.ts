import { SAUCE_RADIUS } from '../core/spread';
import { smooth, type Ground } from './relief';

/** Wie geschmolzener Käse liegt, je nach Zahl der Portionen. */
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

/**
 * Wie viel geschmolzener Käse an dieser Stelle liegt: 0 heißt keiner, 1 volle Dicke. Vorne ist er rund
 * wie ein Tropfen, dahinter eben.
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
  if (flow <= 0) return 0;
  const left = 1 - Math.min(1, flow / 0.42);
  return Math.sqrt(1 - left * left);
}
