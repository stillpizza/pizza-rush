import type { Ingredient } from './ingredients';

/** Nach dieser Zeit beginnt die Bewegung von vorn. */
export const LOOP_MS = 3200;
const SPLIT_MS = 130;

/** Erst ein kurzer Wisch durch eine Zutat, dann ein langer durch zwei. Orte in Punkten des Spielfelds. */
export const STROKES = [
  { startMs: 500, ms: 220, from: 44, to: 134 },
  { startMs: 1300, ms: 380, from: 172, to: 348 },
] as const;

/** Ab der zweiten Zutat eines Wischs zählt jede doppelt, wie im Spiel. */
export const DEMO_ITEMS: readonly {
  readonly kind: Ingredient;
  readonly x: number;
  readonly stroke: number;
  readonly portions: 1 | 2;
}[] = [
  { kind: 'tomato', x: 88, stroke: 0, portions: 1 },
  { kind: 'mushroom', x: 218, stroke: 1, portions: 1 },
  { kind: 'onion', x: 302, stroke: 1, portions: 2 },
];

const share = (ms: number, length: number) => Math.min(1, Math.max(0, ms / length));

/** Wie weit jeder Wisch und jede Zutat zu dieser Zeit ist, von 0 bis 1. */
export function demoAt(ms: number): { strokes: number[]; splits: number[] } {
  const now = ms % LOOP_MS;
  return {
    strokes: STROKES.map((stroke) => share(now - stroke.startMs, stroke.ms)),
    splits: DEMO_ITEMS.map(({ x, stroke }) => {
      const { startMs, ms, from, to } = STROKES[stroke]!;
      const hitMs = startMs + (ms * (x - from)) / (to - from);
      return share(now - hitMs, SPLIT_MS);
    }),
  };
}
