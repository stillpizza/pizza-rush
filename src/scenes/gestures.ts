import { markAngle } from '../core/board';
import type { FirstStep } from '../core/firstSteps';
import type { Round } from '../core/round';
import type { CounterView } from './CounterView';
import { PACK, PIZZA, toward, type FinishView } from './FinishView';
import type { Gesture } from './GuidingHand';
import { SLOTS } from './OvenView';
import { PIZZA_SPOT } from './pizzaMoves';
import type { PrepView } from './PrepView';
import { navX, NAV_TOP } from './StationNav';
import { TIP } from './Strewer';
import { DOUGH_BOX, LADLE_OFFSET, POT } from './WorkSurface';

/** So weit über den Rand der Pizza beginnt und endet der Schnitt. */
const CUT_REACH = PIZZA.radius - 4;
/** So weit zu beiden Seiten der Mitte wandert ein Extra über die Pizza. */
const STREW_REACH = 80;

interface Views {
  readonly counter: CounterView;
  readonly prep: PrepView;
  readonly finish: FinishView;
}

/** Wo und wie man diesen Handgriff macht. Null, wenn er gerade nicht zu sehen ist. */
export function gestureFor(
  step: FirstStep,
  round: Round,
  { counter, prep, finish }: Views,
): Gesture | null {
  switch (step.do) {
    case 'accept':
      return counter.accept.text ? { path: [counter.accept.center] } : null;
    case 'collect':
      return { path: [counter.collect.center] };
    case 'go':
      return { path: [{ x: navX(step.to), y: NAV_TOP + 50 }] };
    case 'dough':
      return { path: [DOUGH_BOX, PIZZA_SPOT], item: { name: 'dough-ball' } };
    case 'roll':
      return { path: [PIZZA_SPOT] };
    case 'sauce':
      return { path: [POT, PIZZA_SPOT], item: { name: 'ladle', offset: LADLE_OFFSET } };
    case 'topping': {
      // Die Theke fährt noch.
      if (prep.bench.step !== 'toppings') return null;
      const from = prep.bowls.centerOf(step.kind);
      return { path: [from, PIZZA_SPOT], item: { name: `portion-${step.kind}` } };
    }
    case 'bake':
      return { path: [prep.bakeButton.center] };
    case 'takeOut':
      return { path: [SLOTS[step.slot]!] };
    case 'cut': {
      const { pieces } = round.board.current!.ticket.customer.order;
      const angle = markAngle(pieces, step.mark);
      return { path: [toward(angle, CUT_REACH), toward(angle, -CUT_REACH)] };
    }
    case 'extra': {
      const from = finish.homeOf(step.kind);
      if (!from) return null;
      // Das Extra landet neben dem Finger, nicht darunter.
      const [left, right] = [-STREW_REACH, STREW_REACH].map((x) => ({
        x: PIZZA.x - TIP.x + x,
        y: PIZZA.y - TIP.y,
      }));
      return { path: [from, left!, right!], item: { name: step.kind } };
    }
    case 'pack':
    case 'leave':
      return { path: [PACK] };
  }
}
