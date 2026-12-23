import { FULL_TAPS } from '../../src/core/dough';
import type { Round } from '../../src/core/round';

/** Rollt einen Teig aus und legt ihn als Boden auf die mittlere Spalte. */
export function giveBase(round: Round): Round {
  round.dough.place();
  for (let i = 0; i < FULL_TAPS; i++) round.dough.tap();
  if (!round.placeBase(1)) throw new Error('Boden ließ sich nicht ablegen');
  return round;
}
