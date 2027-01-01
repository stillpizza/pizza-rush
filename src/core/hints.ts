import type { BakedPizza } from './board';
import { FIELD, positionOf } from './flight';
import type { Ingredient } from './ingredients';
import { slipEntries } from './order';
import { stageOf, timingOf, type BakingPizza } from './oven';
import type { Plan } from './plan';
import type { Round } from './round';

/** Was das Spiel jedem Spieler nur einmal erklärt. */
export const HINTS = [
  'mold',
  'baking',
  'cutting',
  'extras',
  'slicing',
  'missing',
  'surplus',
  'early',
  'late',
  'burnt',
  'hurried',
  'critic',
] as const;
export type Hint = (typeof HINTS)[number];

/** Was der Spieler schon kennt: Hinweise und die Hand, die ihm die erste Pizza vormacht. */
export const LESSONS = [...HINTS, 'firstSteps'] as const;
export type Lesson = (typeof LESSONS)[number];

type Seen = ReadonlySet<Lesson>;

/** Was dem Spieler gerade zum ersten Mal begegnet, ohne dass er etwas antippt. */
export function hintInSight(
  { cutting, flying, station, oven, queue }: Round,
  { stages }: Plan,
  seen: Seen,
): Hint | null {
  if (cutting) {
    if (!seen.has('slicing')) return 'slicing';
    if (seen.has('mold')) return null;
    // Erst ab hier lässt er sich treffen.
    const inSight = flying.some(
      (item) => item.kind === 'mold' && positionOf(item).y <= FIELD.bottom,
    );
    return inSight ? 'mold' : null;
  }
  if (station === 'counter') {
    const guest = queue.waiting[0]?.guest;
    return guest && !seen.has(guest) ? guest : null;
  }
  if (station !== 'oven') return null;
  if (!seen.has('burnt') && burntIn(oven)) return 'burnt';
  const baking = oven.pizzas.length > 0 && stages.length > 0;
  return baking && !seen.has('baking') ? 'baking' : null;
}

/** Die erste verbrannte Pizza im Ofen. */
export const burntIn = ({ pizzas }: Round['oven']): BakingPizza | undefined =>
  pizzas.find((pizza) => stageOf(pizza) === 'burnt');

/** Kommt diese Pizza zu früh oder zu spät heraus, und der Spieler bekam das noch nie erklärt? */
export function mistimed(pizza: BakingPizza, seen: Seen): 'early' | 'late' | null {
  const timing = timingOf(pizza);
  return (timing === 'early' || timing === 'late') && !seen.has(timing) ? timing : null;
}

/** Wäre diese Portion auf der Pizza zu viel, und der Spieler bekam das noch nie erklärt? */
export function surplusOf(kind: Ingredient, round: Round, seen: Seen): Hint | null {
  const { current, toppings } = round;
  if (!current || seen.has('surplus') || round.checkTopping(kind) !== 'placed') return null;
  const entries = slipEntries(current.customer.order, [...toppings, kind]);
  return entries.some((entry) => entry.kind === kind && entry.have > entry.want) ? 'surplus' : null;
}

/** Fehlt auf der Pizza, die in den Ofen soll, etwas Bestelltes, und der Spieler bekam das noch nie erklärt? */
export function missingOn({ current, toppings }: Round, seen: Seen): Hint | null {
  if (!current || seen.has('missing')) return null;
  const entries = slipEntries(current.customer.order, toppings);
  return entries.some(({ have, want }) => have < want) ? 'missing' : null;
}

/** Was auf dieser Pizza ganz fehlt und der Spieler noch nie erklärt bekam. */
export function forgottenOn({ ticket, cuts, garnishes }: BakedPizza, seen: Seen): Hint | null {
  const wanted = ticket.customer.order.garnishes;
  if (cuts.length === 0 && !seen.has('cutting')) return 'cutting';
  const missing = wanted.length > 0 && !wanted.some((kind) => garnishes.includes(kind));
  return missing && !seen.has('extras') ? 'extras' : null;
}
