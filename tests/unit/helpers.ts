import type { Dough } from '../../src/core/dough';
import type { Round } from '../../src/core/round';

/** Punkte eines Kreises um die Mitte. Negative Zahlen laufen links herum. */
export function circle(
  move: (dx: number, dy: number) => void,
  circles: number,
  radius = 30,
  start = 0,
): void {
  const steps = Math.ceil(Math.abs(circles) * 24);
  for (let i = 0; i <= steps; i++) {
    const angle = start + (i / steps) * circles * 2 * Math.PI;
    move(radius * Math.cos(angle), radius * Math.sin(angle));
  }
}

export function rollOut(dough: Dough, circles = 2.01): void {
  circle((dx, dy) => dough.roll(dx, dy), circles);
  dough.endRoll();
}

export function spreadSauce(dough: Dough, circles = 3.01): void {
  circle((dx, dy) => dough.spread(dx, dy), circles);
  dough.endSpread();
}

/** Bereitet einen Boden zu und legt ihn auf die mittlere Spalte. */
export function giveBase(round: Round): Round {
  round.dough.place();
  rollOut(round.dough);
  spreadSauce(round.dough);
  if (!round.placeBase(1)) throw new Error('Boden ließ sich nicht ablegen');
  return round;
}
