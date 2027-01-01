import de from './de.json';

export type TextKey = keyof typeof de;

/** Alle sichtbaren Texte kommen aus den Sprachdateien. Weitere Sprachen kommen hier dazu. */
export function t(key: TextKey): string {
  return de[key];
}

/** Ein Tag ohne Jahr, etwa „30. Dez.“, oder „heute“. */
export function formatDay(at: number, now = Date.now()): string {
  const day = new Date(at);
  if (day.toDateString() === new Date(now).toDateString()) return t('receipt.today');
  return day.toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
}

/** Betrag mit echtem Minuszeichen, auf Wunsch auch mit Plus. */
export function dollars(amount: number, signed = false): string {
  const sign = amount < 0 ? '−' : signed ? '+' : '';
  return `${sign}${Math.abs(amount)}\u00a0$`;
}
