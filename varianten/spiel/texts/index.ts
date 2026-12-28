import de from './de.json';

export type TextKey = keyof typeof de;

/** Alle sichtbaren Texte kommen aus den Sprachdateien. Weitere Sprachen kommen hier dazu. */
export function t(key: TextKey): string {
  return de[key];
}

/** Betrag mit echtem Minuszeichen, auf Wunsch auch mit Plus. */
export function dollars(amount: number, signed = false): string {
  const sign = amount < 0 ? '−' : signed ? '+' : '';
  return `${sign}${Math.abs(amount)}\u00a0$`;
}
