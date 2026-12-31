/** Wer auf der Straße unterwegs ist, siehe docs/stil.md. */
export type Traveller =
  'cloud' | 'taxi' | 'bus' | 'car' | 'walker-0' | 'walker-1' | 'walker-2' | 'walker-dog';

/** Eine Spur. Alle darauf sind gleich schnell, so fährt niemand in den anderen hinein. */
export interface Lane {
  /** Nach rechts 1, nach links -1. */
  readonly direction: 1 | -1;
  /** Punkte je Sekunde. */
  readonly speed: number;
  /** Nach so vielen Sekunden beginnt der Fahrplan von vorn. */
  readonly loop: number;
  /** Wer in welcher Sekunde am Rand auftaucht. */
  readonly plan: readonly (readonly [second: number, who: Traveller])[];
}

/** Breite des Spielfelds in Punkten, wie in `flight.ts`. */
const WIDTH = 393;
/** So weit neben dem Bild tauchen alle auf und verschwinden wieder. Reicht für den Bus. */
const OUTSIDE = 90;
const WAY = WIDTH + 2 * OUTSIDE;

/**
 * Ein ruhiger Fahrplan: meist ist ein Auto zu sehen, selten zwei je Spur, dazwischen ist die Straße
 * auch einmal leer. Bei Sekunde 0 steht das Bild für alle, die Bewegung abgeschaltet haben.
 */
export const LANES = {
  clouds: {
    direction: 1,
    speed: 4,
    loop: 210,
    plan: [
      [-42, 'cloud'],
      [-98, 'cloud'],
      [35, 'cloud'],
    ],
  },
  walkers: {
    direction: 1,
    speed: 12,
    loop: 96,
    plan: [
      [-22, 'walker-dog'],
      [12, 'walker-0'],
      [44, 'walker-1'],
    ],
  },
  walkersBack: {
    direction: -1,
    speed: 10,
    loop: 118,
    plan: [
      [-37, 'walker-2'],
      [20, 'walker-1'],
      [58, 'walker-dog'],
    ],
  },
  far: {
    direction: -1,
    speed: 62,
    loop: 43,
    plan: [
      [-3, 'taxi'],
      [9, 'bus'],
      [20, 'taxi'],
      [30, 'car'],
    ],
  },
  near: {
    direction: 1,
    speed: 84,
    loop: 37,
    plan: [
      [4, 'taxi'],
      [13, 'taxi'],
      [21, 'car'],
      [29, 'taxi'],
    ],
  },
} as const satisfies Record<string, Lane>;
export type LaneName = keyof typeof LANES;

/** Wo jemand nach so vielen Sekunden ist. Außerhalb des Bildes null. */
export function placeOf({ direction, speed, loop }: Lane, start: number, seconds: number) {
  const since = (((seconds - start) % loop) + loop) % loop;
  const way = since * speed;
  if (way > WAY) return null;
  return direction > 0 ? way - OUTSIDE : WIDTH + OUTSIDE - way;
}
