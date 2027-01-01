/** Liest, was auf dem Gerät gespeichert war. Es kann fehlen, kaputt oder von Hand geändert sein. */
export function parseJson(saved: string | null): unknown {
  try {
    return JSON.parse(saved ?? 'null');
  } catch {
    return null;
  }
}

/** Eine Anzahl, unlesbar ist 0. */
export const asCount = (value: unknown): number =>
  Number.isSafeInteger(value) && (value as number) > 0 ? (value as number) : 0;

export const asRecord = (value: unknown): Record<string, unknown> =>
  typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};
