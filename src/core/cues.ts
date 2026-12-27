import { INGREDIENTS } from './ingredients';

/**
 * Was die Spielregeln zu hören geben. Eine Zutat steht für das Schneiden dieser Zutat, „wheel“ für
 * den Pizzaroller.
 */
export const CUES = [
  'accept',
  'place',
  'tap1',
  'tap2',
  'tap3',
  'sauce',
  ...INGREDIENTS,
  'mold',
  'topping',
  'oven',
  'out',
  'wheel',
  'garnish',
  'pack',
  'ready',
  'late',
  'burnt',
  'sold',
  'tip',
  'failed',
  'broke',
  'over',
] as const;
export type Cue = (typeof CUES)[number];

export interface CueDetail {
  /** Ofenplatz der Pizza. */
  readonly slot?: number;
  /** Die wievielte Zutat eines Zugs, ab 0. */
  readonly order?: number;
  /** Ihre Schale ist schon voll. */
  readonly missed?: boolean;
}

export type OnCue = (cue: Cue, detail?: CueDetail) => void;

export const SILENT: OnCue = () => {};
