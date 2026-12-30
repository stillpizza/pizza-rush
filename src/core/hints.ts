import type { BakedPizza } from './board';
import { FIELD, positionOf } from './flight';
import type { Plan } from './plan';
import type { Round } from './round';

/** Was das Spiel jedem Spieler nur einmal erklärt. */
export const HINTS = ['mold', 'baking', 'cutting', 'extras'] as const;
export type Hint = (typeof HINTS)[number];

type Seen = ReadonlySet<Hint>;

/** Was dem Spieler gerade zum ersten Mal begegnet, ohne dass er etwas antippt. */
export function hintInSight(
  { cutting, flying, station, oven }: Round,
  { stages }: Plan,
  seen: Seen,
): Hint | null {
  if (cutting) {
    if (seen.has('mold')) return null;
    // Erst ab hier lässt er sich treffen.
    const inSight = flying.some(
      (item) => item.kind === 'mold' && positionOf(item).y <= FIELD.bottom,
    );
    return inSight ? 'mold' : null;
  }
  const baking = station === 'oven' && oven.pizzas.length > 0 && stages.length > 0;
  return baking && !seen.has('baking') ? 'baking' : null;
}

/** Was auf dieser Pizza ganz fehlt und der Spieler noch nie erklärt bekam. */
export function forgottenOn({ ticket, cuts, garnishes }: BakedPizza, seen: Seen): Hint | null {
  const wanted = ticket.customer.order.garnishes;
  if (cuts.length === 0 && !seen.has('cutting')) return 'cutting';
  const missing = wanted.length > 0 && !wanted.some((kind) => garnishes.includes(kind));
  return missing && !seen.has('extras') ? 'extras' : null;
}
