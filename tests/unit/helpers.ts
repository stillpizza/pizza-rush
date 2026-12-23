import { FULL_TAPS, type Dough } from '../../src/core/dough';
import type { Round } from '../../src/core/round';

export function rollOut(dough: Dough, taps = FULL_TAPS): void {
  for (let i = 0; i < taps; i++) dough.tap();
}

/** Bereitet einen Boden zu und legt ihn auf die mittlere Spalte. */
export function giveBase(round: Round): Round {
  round.dough.place();
  rollOut(round.dough);
  round.dough.addSauce();
  if (!round.placeBase(1)) throw new Error('Boden ließ sich nicht ablegen');
  return round;
}
