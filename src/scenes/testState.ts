import { positionOf } from '../core/flight';
import { INGREDIENTS } from '../core/ingredients';
import { signalOf, stageOf, type Signal } from '../core/oven';
import type { Round } from '../core/round';
import type { CounterView } from './CounterView';
import type { CutView } from './CutView';
import type { FinishView } from './FinishView';
import type { MissedSign } from './MissedSign';
import type { OvenView } from './OvenView';
import type { PrepView } from './PrepView';
import type { RushSign } from './RushSign';
import type { StationNav } from './StationNav';
import type { TicketBar } from './TicketBar';
import type { TicketDetails } from './TicketDetails';

interface Views {
  readonly counter: CounterView;
  readonly prep: PrepView;
  readonly cut: CutView;
  readonly oven: OvenView;
  readonly finish: FinishView;
  readonly nav: StationNav;
  readonly missed: MissedSign;
  readonly rush: RushSign;
  readonly tickets: TicketBar;
  readonly details: TicketDetails;
}

/**
 * Was im laufenden Spiel zu sehen ist, als Text. Browser-Tests lesen es an der Seite ab, weil der Canvas
 * selbst keine Struktur hat.
 */
export function testState(round: Round, views: Views) {
  const { dough, oven, stock, board } = round;
  const { cut, prep, finish } = views;
  const slots = (signal: Signal) =>
    oven.pizzas
      .filter((pizza) => signalOf(pizza) === signal)
      .map((pizza) => pizza.slot)
      .join(' ');
  const notice = round.station === 'finish' ? finish.notice : prep.notice;
  return {
    station: round.station,
    cutting: round.cutting,
    badges: views.nav.badges,
    tickets: views.tickets.key,
    details: views.details.content,
    waiting: round.queue.waiting.length,
    people: views.counter.people,
    guests: [...round.queue.waiting, ...round.rail.tickets.map(({ customer }) => customer)]
      .map(({ guest }) => guest ?? '-')
      .join(' '),
    offer: views.counter.offer,
    accept: views.counter.accept.text,
    bill: views.counter.bill,
    flying: round.flying
      .map((item) => {
        const { x, y } = positionOf(item);
        return `${item.id}:${item.kind}:${x.toFixed()}:${y.toFixed()}`;
      })
      .join(' '),
    dough: dough.present ? dough.taps : '',
    sauce: dough.present ? dough.sauced : '',
    toppings: round.toppings.length,
    stock: INGREDIENTS.map((kind) => `${kind}:${stock.count(kind)}`).join(' '),
    step: prep.bench.position % 1 ? 'moving' : prep.bench.step,
    choice: round.choice.join(' '),
    signs: prep.bowls.signs,
    counts: cut.countTexts,
    kinds: [views.tickets, views.details, views.counter].map(({ kinds }) => kinds).join(' | '),
    bake: `${prep.bakeButton.look}: ${prep.bakeButton.text}`,
    more: prep.moreButton.text ? prep.moreButton.look : '',
    hint: round.cutting ? cut.text : notice.text,
    flame: cut.signal ?? '',
    oven: oven.pizzas
      .map((pizza) => `${pizza.slot}:${pizza.ticket.number}:${stageOf(pizza)}`)
      .join(' '),
    lit: slots('go'),
    late: slots('late'),
    dials: views.oven.dials,
    note: views.oven.notice.text,
    board: board.pizzas
      .map(({ ticket, stage, cuts, garnishes }) =>
        [ticket.number, stage, cuts.length, garnishes.join('+')].join(':'),
      )
      .join(' '),
    extras: board.current?.extras.join(' ') ?? '',
    strewn: finish.shares,
    blinks: finish.blinks,
    look: round.station === 'counter' ? '' : views[round.station].look,
    pack: finish.button,
    marks: finish.marksVisible,
    money: round.money,
    tablet: round.station === 'counter' && !round.cutting ? views.counter.money.text : '',
    change: views.counter.money.change,
    missed: views.missed.text,
    rush: views.rush.text,
    next: finish.next.key,
  };
}
