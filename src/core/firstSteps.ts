import { DOUGH_COST } from './money';
import { FULL_TAPS } from './dough';
import type { Garnish, Ingredient } from './ingredients';
import { stageOf, timingOf } from './oven';
import type { Round } from './round';
import type { Station } from './stations';

/** Ein Handgriff auf dem Weg zur ersten verkauften Pizza. */
export type FirstStep =
  | { readonly do: 'accept' | 'collect' }
  | { readonly do: 'dough' | 'roll' | 'sauce' | 'bake' }
  | { readonly do: 'topping'; readonly kind: Ingredient }
  | { readonly do: 'takeOut'; readonly slot: number }
  | { readonly do: 'cut'; readonly mark: number }
  | { readonly do: 'extra'; readonly kind: Garnish }
  | { readonly do: 'pack' | 'leave' }
  | { readonly do: 'go'; readonly to: Station };

interface Goal {
  readonly station: Station;
  /** Null heißt: dort abwarten. */
  readonly step: FirstStep | null;
}

/** Was der Spieler als Nächstes tun sollte. Null, wenn er warten oder selbst entscheiden soll. */
export function nextStep(round: Round): FirstStep | null {
  if (round.over || round.cutting) return null;
  const goal = goalOf(round);
  if (!goal || goal.station === round.station) return goal?.step ?? null;
  // Dort liegt unter dem Daumen ein eigener Knopf zum Tresen.
  const canLeave = round.station === 'finish' && !round.board.current;
  if (canLeave && goal.step?.do === 'collect') return { do: 'leave' };
  return { do: 'go', to: goal.station };
}

/** Am weitesten ist, was dem Kassieren am nächsten ist. */
function goalOf(round: Round): Goal | null {
  if (round.ready.length > 0) return { station: 'counter', step: { do: 'collect' } };
  if (round.board.current) return { station: 'finish', step: finishing(round) };
  const done = round.oven.pizzas.find((pizza) => {
    return stageOf(pizza) !== 'raw' && timingOf(pizza) !== 'early';
  });
  if (done) return { station: 'oven', step: { do: 'takeOut', slot: done.slot } };
  if (round.current) {
    const step = preparing(round);
    return step && { station: 'prep', step };
  }
  if (round.oven.pizzas.length > 0) return { station: 'oven', step: null };
  return round.queue.waiting.length > 0 ? { station: 'counter', step: { do: 'accept' } } : null;
}

function finishing({ board }: Round): FirstStep {
  const { ticket, garnishes } = board.current!;
  if (board.nextMark !== null) return { do: 'cut', mark: board.nextMark };
  const kind = ticket.customer.order.garnishes.find((wanted) => !garnishes.includes(wanted));
  return kind ? { do: 'extra', kind } : { do: 'pack' };
}

function preparing(round: Round): FirstStep | null {
  const { dough, current, choice, needs, bakeState } = round;
  if (!dough.present) return round.money >= DOUGH_COST ? { do: 'dough' } : null;
  if (dough.taps < FULL_TAPS) return { do: 'roll' };
  if (!dough.sauced) return { do: 'sauce' };
  const [need] = needs.get(current!)!;
  // Auf eine volle Pizza passt nichts mehr, auch wenn etwas fehlt.
  const full = need && round.checkTopping(need.kind) === 'full';
  if (!need || full) return bakeState === 'ready' ? { do: 'bake' } : null;
  // Eine leere Schale sagt selbst, was zu tun ist.
  return round.stock.count(need.kind) > 0 && choice.includes(need.kind)
    ? { do: 'topping', kind: need.kind }
    : null;
}
