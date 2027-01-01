/**
 * Gewinn für einen, zwei und drei Sterne. Eine perfekte Pizza bringt 6 $, eine mit einem Fehler etwa
 * 2 $: Einen Stern gibt es für einen Fehler je Pizza, für drei bleibt Luft für ein bis zwei Fehler.
 */
export const goalsFor = (customers: number): readonly number[] =>
  [2, 3.5, 5].map((share) => Math.round(share * customers));

/** Was an einem Tag oder in einem endlosen Spiel zusammenkommt, alle Beträge in Dollar. */
export interface DaySummary {
  readonly perfect: number;
  readonly flawed: number;
  /** Kunden, die wegen der vollen Schlange weitergegangen sind. */
  readonly missed: number;
  readonly burnt: number;
  readonly income: number;
  /** In den Einnahmen enthalten. */
  readonly tips: number;
  readonly spent: number;
}

export const profitOf = ({ income, spent }: DaySummary): number => income - spent;

/** Alle verkauften Pizzen, mit und ohne Fehler. */
export const soldIn = ({ perfect, flawed }: DaySummary): number => perfect + flawed;

/** @param customers so viele Kunden hat der Tag */
export const starsFor = (profit: number, customers: number): number =>
  goalsFor(customers).filter((goal) => profit >= goal).length;
