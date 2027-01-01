import type { Plan } from './plan';

type Goals = Pick<Plan, 'customers' | 'extraGoal'>;

/**
 * Gewinn für einen, zwei und drei Sterne. Eine perfekte Pizza bringt 6 $, eine mit einem Fehler etwa
 * 2 $: Einen Stern gibt es für einen Fehler je Pizza, für drei bleibt Luft für ein bis zwei Fehler.
 * Was besondere Gäste mehr bringen, zählt für zwei Sterne halb und für drei ganz.
 */
export const goalsFor = ({ customers, extraGoal = 0 }: Goals): readonly number[] =>
  [
    [2, 0],
    [3.5, 0.5],
    [5, 1],
  ].map(([share, extra]) => Math.round(share! * customers + extra! * extraGoal));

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

export const starsFor = (profit: number, day: Goals): number =>
  goalsFor(day).filter((goal) => profit >= goal).length;
