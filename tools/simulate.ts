import { cutsFor } from '../src/core/board';
import { profitOf, starsFor } from '../src/core/day';
import { FULL_TAPS } from '../src/core/dough';
import { itemAt, positionOf, type Flying } from '../src/core/flight';
import { stageOf, timeLeft, timingOf, type BakingPizza } from '../src/core/oven';
import { ENDLESS, type Plan } from '../src/core/plan';
import { deriveRandom } from '../src/core/random';
import { Round } from '../src/core/round';
import type { Station } from '../src/core/stations';
import { DAYS } from '../src/core/story';

/**
 * Wie jemand spielt. Alle Werte sind geschätzt und an keinem echten Spieler gemessen: Sie taugen, um zwei
 * Stände des Spiels zu vergleichen, nicht als Vorhersage.
 */
interface Player {
  readonly name: string;
  /** Eine Bewegung mit dem Daumen, auch der Wechsel der Station. */
  readonly moveMs: number;
  /** Bis klar ist, was als Nächstes dran ist. */
  readonly thinkMs: number;
  /** So oft geht ein Handgriff daneben: falsche Zutat, vergessener Schnitt, vergessenes Extra. */
  readonly slip: number;
}

const PLAYERS: readonly Player[] = [
  { name: 'neu', moveMs: 900, thinkMs: 1200, slip: 0.08 },
  { name: 'geübt', moveMs: 500, thinkMs: 450, slip: 0.03 },
  { name: 'schnell', moveMs: 300, thinkMs: 200, slip: 0.01 },
];

const STEP_MS = 50;
/** So lange läuft das endlose Spiel höchstens. */
const ENDLESS_MS = 10 * 60_000;
/** Ein Tag, der so lange dauert, hängt. */
const STUCK_MS = 30 * 60_000;

interface Result {
  readonly stars: number;
  readonly profit: number;
  readonly sold: number;
  readonly perfect: number;
  readonly burnt: number;
  readonly missed: number;
  readonly seconds: number;
  /** Anteil der Zeit, in der es nichts zu tun gab. */
  readonly idle: number;
}

/** Was als Nächstes zu tun ist und wie viele Bewegungen es kostet. */
interface Job {
  readonly at: Station;
  readonly moves: number;
  readonly act: () => void;
}

function play(plan: Plan, player: Player, seed: number): Result {
  const random = deriveRandom(() => seed / 2 ** 32);
  const round = new Round(random, undefined, plan);
  const slips = () => random() < player.slip;
  const limit = plan.customers === Infinity ? ENDLESS_MS : STUCK_MS;
  let time = 0;
  let idle = 0;
  const wait = (ms: number) => {
    for (let left = ms; left > 0 && !round.over; left -= STEP_MS) {
      round.advance(STEP_MS);
      time += STEP_MS;
    }
  };
  while (!round.over && time < limit) {
    const job = nextJob(round, player, slips, wait);
    if (!job) {
      wait(STEP_MS);
      idle += STEP_MS;
      continue;
    }
    if (round.station !== job.at || round.cutting) {
      wait(player.moveMs);
      round.goTo(job.at);
    }
    wait(player.thinkMs + job.moves * player.moveMs);
    job.act();
  }
  if (time >= limit && plan.customers !== Infinity) throw new Error('Der Tag endet nicht');
  const { summary, sold } = round;
  const profit = profitOf(summary);
  return {
    stars: plan.customers === Infinity ? 0 : starsFor(profit, plan.customers),
    profit,
    sold,
    perfect: summary.perfect,
    burnt: summary.burnt,
    missed: summary.missed,
    seconds: time / 1000,
    idle: idle / time,
  };
}

/** Erst, was sonst verdirbt, dann was Geld bringt, dann der Reihe nach. */
function nextJob(
  round: Round,
  player: Player,
  slips: () => boolean,
  wait: (ms: number) => void,
): Job | null {
  const { oven, board, queue, rail, dough } = round;
  const isDone = (pizza: BakingPizza) => stageOf(pizza) !== 'raw' && timingOf(pizza) !== 'early';
  const done = [...oven.pizzas].filter(isDone).sort((a, b) => timeLeft(a) - timeLeft(b))[0];
  if (done) return { at: 'oven', moves: 1, act: () => round.takeOut(done.id) };
  if (round.ready.length > 0) return { at: 'counter', moves: 1, act: () => round.collect() };
  if (queue.waiting.length > 0 && !rail.full) {
    return { at: 'counter', moves: 1, act: () => round.accept() };
  }
  const baked = board.current;
  if (baked) {
    const { pieces, garnishes } = baked.ticket.customer.order;
    return {
      at: 'finish',
      moves: cutsFor(pieces) + garnishes.length * 2 + 1,
      act: () => {
        for (let mark = 0; mark < cutsFor(pieces); mark++) if (!slips()) board.cut(mark);
        for (const kind of garnishes) if (!slips()) round.scatter(kind);
        round.pack();
      },
    };
  }
  const { current } = round;
  if (!current) return null;
  if (!dough.present) {
    return {
      at: 'prep',
      moves: FULL_TAPS / 2 + 2,
      act: () => {
        if (round.placeDough() !== 'placed') return;
        for (let i = 0; i < FULL_TAPS; i++) dough.tap();
        dough.addSauce();
        wait(STEP_MS);
      },
    };
  }
  if (round.short) return { at: 'prep', moves: 1, act: () => slice(round, player, slips, wait) };
  const needs = round.needs.get(current)!;
  if (needs.length === 0 && oven.full) return null;
  return {
    at: 'prep',
    moves: needs.reduce((sum, { count }) => sum + count, 0) + 1,
    act: () => {
      for (const { kind, count } of needs) {
        for (let i = 0; i < count; i++) {
          const wrong = round.choice.find(
            (other) => other !== kind && round.stock.count(other) > 0,
          );
          round.addTopping(slips() && wrong ? wrong : kind);
        }
      }
      round.bake();
    },
  };
}

/** Schneidet, bis alles für die Pizza da ist, die gerade dran ist. */
function slice(
  round: Round,
  player: Player,
  slips: () => boolean,
  wait: (ms: number) => void,
): void {
  round.startCutting();
  const isVisible = (item: Flying) => itemAt([item], positionOf(item)) !== null;
  while (round.short && !round.over) {
    const missing = round.needs.get(round.current!)!.filter(({ covered }) => !covered);
    const visible = round.flying.filter(isVisible);
    const mold = visible.find(({ kind }) => kind === 'mold');
    const wanted = visible.filter(({ kind }) => missing.some((need) => need.kind === kind));
    if (wanted.length === 0) {
      wait(STEP_MS);
      continue;
    }
    round.cut(mold && slips() ? [mold, ...wanted] : wanted);
    wait(player.moveMs);
  }
}

const average = (values: readonly number[]) =>
  values.reduce((sum, value) => sum + value, 0) / values.length;

/** Spielt jeden Tag mit jedem Spieler so oft und fasst zusammen. Gleiche Regeln ergeben gleiche Zahlen. */
export function simulate(rounds: number, wanted: readonly string[] = []) {
  const plans = [...DAYS.map((day) => [day.id, day] as const), ['endlos', ENDLESS] as const];
  return plans
    .filter(([id]) => wanted.length === 0 || wanted.includes(id))
    .flatMap(([id, plan]) =>
      PLAYERS.map((player) => {
        const results = Array.from({ length: rounds }, (_, i) =>
          play(plan, player, (i + 1) * 7919),
        );
        const mean = (key: keyof Result) => average(results.map((result) => result[key]));
        const withStars = (stars: number) =>
          `${Math.round(average(results.map((result) => (result.stars === stars ? 100 : 0))))} %`;
        return {
          Tag: id,
          Spieler: player.name,
          ...(plan === ENDLESS
            ? {}
            : {
                '0 ★': withStars(0),
                '1 ★': withStars(1),
                '2 ★': withStars(2),
                '3 ★': withStars(3),
              }),
          Gewinn: mean('profit').toFixed(1),
          verkauft: mean('sold').toFixed(1),
          perfekt: `${Math.round((mean('perfect') / mean('sold')) * 100)} %`,
          verbrannt: mean('burnt').toFixed(1),
          verpasst: mean('missed').toFixed(1),
          Minuten: (mean('seconds') / 60).toFixed(1),
          Leerlauf: `${Math.round(mean('idle') * 100)} %`,
        };
      }),
    );
}
