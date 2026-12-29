/** So viele Kunden kommen an einem Arbeitstag, auch wenn sie bei voller Schlange gleich weitergehen. */
export const DAY_CUSTOMERS = 8;

/**
 * Gewinn für einen, zwei und drei Sterne. Eine perfekte Pizza bringt 6 $, eine mit einem Fehler etwa
 * 2 $: Einen Stern gibt es für einen Fehler je Pizza, drei auch noch mit zwei solchen Pizzen.
 */
export const STAR_PROFITS = [16, 28, 40] as const;

/** Was an einem Tag zusammenkommt, alle Beträge in Dollar. */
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

export const starsFor = (profit: number): number =>
  STAR_PROFITS.filter((goal) => profit >= goal).length;
