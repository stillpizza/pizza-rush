/**
 * Leitet aus einer Zufallsquelle eine eigene Folge ab. So hängen Bestellungen nicht davon ab, wie viel
 * gerade fliegt, und Tests können beides getrennt festlegen.
 */
export function deriveRandom(source: () => number): () => number {
  let state = Math.floor(source() * 2 ** 32);
  // Mulberry32
  return () => {
    state = (state + 0x6d2b79f5) | 0;
    let mixed = Math.imul(state ^ (state >>> 15), 1 | state);
    mixed = (mixed + Math.imul(mixed ^ (mixed >>> 7), 61 | mixed)) ^ mixed;
    return ((mixed ^ (mixed >>> 14)) >>> 0) / 2 ** 32;
  };
}

/** Eine feste Zufallsfolge: Dieselbe Zahl ergibt immer dieselben Werte. */
export const seededRandom = (seed: number): (() => number) =>
  deriveRandom(() => (seed * 0.6180339887) % 1);

/** Zieht so viele verschiedene Einträge in zufälliger Reihenfolge. */
export function drawSome<Entry>(
  entries: readonly Entry[],
  count: number,
  random: () => number,
): Entry[] {
  const pool = [...entries];
  return Array.from(
    { length: count },
    () => pool.splice(Math.floor(random() * pool.length), 1)[0]!,
  );
}
