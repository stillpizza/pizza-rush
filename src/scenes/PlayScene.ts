import { Scene, Scenes, type GameObjects } from 'phaser';
import type { OnCue } from '../core/cues';
import { profitOf, starsFor } from '../core/day';
import { DOUBLE_TAP_MS } from '../core/doubleTap';
import { nextStep } from '../core/firstSteps';
import type { Point } from '../core/flight';
import {
  burntIn,
  forgottenOn,
  LESSONS,
  hintInSight,
  missingOn,
  mistimed,
  surplusOf,
  type Hint,
  type Lesson,
} from '../core/hints';
import { ENDLESS } from '../core/plan';
import { Round } from '../core/round';
import { STATIONS, type Station } from '../core/stations';
import type { Day } from '../core/story';
import { bestGames, recordGame } from '../highscores';
import { paintAhead } from '../images';
import { music } from '../music';
import { toField, useSharpCamera } from '../screen';
import { speaker } from '../sound';
import { tutorials } from '../settings';
import { markSeen, progress, recordDay } from '../story';
import { CounterView } from './CounterView';
import { CutView } from './CutView';
import { FinishView } from './FinishView';
import { gestureFor } from './gestures';
import { GuidingHand } from './GuidingHand';
import { HintCard, type Subject } from './HintCard';
import { OvenView } from './OvenView';
import { DOUGH, painter, SAUCED } from './PizzaPicture';
import { MissedSign } from './MissedSign';
import { PauseMenu } from './PauseMenu';
import { PrepView } from './PrepView';
import { RushSign } from './RushSign';
import { showDayReceipt, showGameReceipt, type Receipt } from './Receipt';
import { NAV_TOP, StationNav } from './StationNav';
import { Taps, type SwitchTap } from './Taps';
import { HEADER_BOTTOM, TicketBar } from './TicketBar';
import { testState } from './testState';
import { TicketDetails } from './TicketDetails';

export interface PlayData {
  /** Der Arbeitstag. Ohne ihn ist es das endlose Spiel. */
  readonly day: Day | null;
  /** Der Tipp, der das Spiel begonnen hat. Dort liegt danach etwas anderes. */
  readonly tap?: SwitchTap;
}

/** Wer beim Spielende noch tippt oder wischt, soll das Ergebnis nicht wegtippen. */
const RESTART_LOCK_MS = 1000;
/** So lange ist nach dem letzten Kunden noch zu sehen, was er bezahlt hat. */
const LAST_BILL_MS = 1000;
/** So lange darf je Bild an Bildern gemalt werden, die der Startbildschirm nicht mehr geschafft hat. */
const PAINTING_MS = 3;
/** So weit darf der zweite Tipp eines Doppeltipps neben dem ersten liegen. */
const SAME_SPOT = 30;

/** Was jede Station können muss. Nur die gewählte ist zu sehen. */
interface StationView {
  readonly layer: GameObjects.Layer;
  /** Was ein Tipp an dieser Stelle bewirkt. */
  tapAt(point: Point, time: number): (() => void) | null;
  update(ms: number): void;
}

const EVERYTHING: ReadonlySet<Lesson> = new Set(LESSONS);

export class PlayScene extends Scene {
  private day: Day | null = null;
  private round!: Round;
  private counter!: CounterView;
  private prep!: PrepView;
  private cut!: CutView;
  private oven!: OvenView;
  private finish!: FinishView;
  private views!: Record<Station, StationView>;
  private nav!: StationNav;
  private missed!: MissedSign;
  private rush!: RushSign;
  private tickets!: TicketBar;
  private details!: TicketDetails;
  private pause!: PauseMenu;
  private hints!: HintCard;
  private hand!: GuidingHand;
  /** Ist der erste Verkauf dieser Runde schon gemerkt? */
  private soldNoted = false;
  private taps!: Taps;
  /** Der letzte Tipp auf „Zur Pizza“, „Abkassieren“ oder „Weiter“. Dort liegt danach etwas anderes. */
  private switchTap: SwitchTap | null = null;
  /** Seit wann der letzte Kunde des Tages bezahlt hat. */
  private doneSince: number | null = null;
  /** Seit wann der Kassenbon mit dem Ergebnis da ist. */
  private overSince: number | null = null;
  private receipt: Receipt | null = null;

  constructor() {
    super('play');
  }

  create({ day, tap }: PlayData): void {
    useSharpCamera(this.cameras.main);
    this.day = day;
    const onCue: OnCue = (cue, detail) => speaker.play(cue, detail);
    this.round = new Round(Math.random, onCue, day ?? ENDLESS);
    this.doneSince = null;
    this.overSince = null;
    this.receipt = null;
    this.soldNoted = false;
    this.switchTap = tap ?? null;

    this.taps = new Taps();
    this.counter = new CounterView(this, this.round);
    this.prep = new PrepView(this, this.round, {
      cut: () => this.startCutting(),
      bake: () => {
        const { round } = this;
        const hint = missingOn(round, this.seen);
        const { toppings } = round;
        if (hint) this.explain(hint, { order: round.current!.customer.order, toppings });
        return hint !== null;
      },
      topping: (kind) => {
        const { round } = this;
        const hint = surplusOf(kind, round, this.seen);
        const toppings = [...round.toppings, kind];
        if (hint) this.explain(hint, { order: round.current!.customer.order, toppings });
        return hint !== null;
      },
    });
    this.cut = new CutView(this, this.round);
    this.oven = new OvenView(this, this.round, (pizza) => {
      const hint = mistimed(pizza, this.seen);
      if (hint) this.explain(hint, { pizza });
      // Zu früh lässt sich noch ändern, zu spät nicht mehr.
      return hint === 'early';
    });
    this.finish = new FinishView(
      this,
      this.round,
      (tap) => this.switchTo('counter', tap),
      (pizza) => {
        const hint = forgottenOn(pizza, this.seen);
        if (hint) this.explain(hint, { order: pizza.ticket.customer.order });
        return hint !== null;
      },
    );
    this.views = {
      counter: this.counter,
      prep: this.prep,
      oven: this.oven,
      finish: this.finish,
    };
    this.details = new TicketDetails(this, this.round);
    this.tickets = new TicketBar(this, this.round);
    this.nav = new StationNav(this, this.round);
    this.missed = new MissedSign(this, this.round);
    this.rush = new RushSign(this, this.round);
    this.pause = new PauseMenu(
      this,
      {
        resume: (tap) => this.resumeGame(tap),
        restart: (tap) => this.playAgain(tap),
        quit: () => this.quit(),
      },
      day !== null,
    );
    this.hints = new HintCard(this, (hint, tap) => this.hintRead(hint, tap));
    const { counter, prep, finish } = this;
    this.hand = new GuidingHand(this, (step) =>
      gestureFor(step, this.round, { counter, prep, finish }),
    );
    this.goTo('counter');
    this.listen();
    music.start();
    document.documentElement.dataset.scene = 'play';
  }

  override update(_time: number, delta: number): void {
    // Steht schon etwas zum Erklären an, bewegt sich vorher nichts mehr.
    const passed = this.hintInSight ? 0 : delta;
    this.round.advance(passed);
    for (const station of STATIONS) this.views[station].update(delta);
    this.cut.update();
    this.tickets.update();
    this.details.update();
    this.nav.update();
    this.missed.update(passed);
    this.rush.update(passed, this.missed.text !== '');
    this.pause.update(this.round.cutting);
    // Bleibt so immer bereit, auch wenn gerade keine Pizza darauf wartet.
    for (const recipe of [DOUGH, SAUCED]) painter.want(recipe, 'ahead');
    painter.advance();
    paintAhead(this, PAINTING_MS);
    if (this.round.over && this.overSince === null) this.end();
    this.guide(delta);
    const hint = this.hintInSight;
    if (hint) this.explain(hint, { pizza: burntIn(this.round.oven) });
    this.report();
  }

  /** Macht den Weg zur ersten verkauften Pizza vor. */
  private guide(ms: number): void {
    const { hand, round, seen } = this;
    // Wer ohne Tutorials schon verkauft hat, braucht sie danach auch nicht mehr.
    // Nur einmal, sonst machte diese Runde ein Zurücksetzen in einem anderen Tab rückgängig.
    if (round.sold > 0 && !this.soldNoted) {
      this.soldNoted = true;
      if (!progress.seen.has('firstSteps')) markSeen('firstSteps');
    }
    const guiding = !seen.has('firstSteps') && round.sold === 0 && !this.details.ticket;
    hand.update(ms, guiding ? nextStep(round) : null);
  }

  private get hintInSight(): Hint | null {
    const { day, round } = this;
    return round.over ? null : hintInSight(round, day ?? ENDLESS, this.seen);
  }

  /** Was nicht mehr erklärt wird. Sind die Tutorials für diesen Modus aus, ist es alles. */
  private get seen(): ReadonlySet<Lesson> {
    return tutorials[this.day ? 'story' : 'endless'].enabled ? progress.seen : EVERYTHING;
  }

  private end(): void {
    const { now } = this.time;
    // Gleich, damit der Schlussklang nicht über der Musik liegt.
    music.stop();
    if (this.round.done) {
      this.doneSince ??= now;
      if (now - this.doneSince < LAST_BILL_MS) return;
    }
    this.overSince = now;
    this.releaseAll();
    this.details.close();
    const { day, round } = this;
    const { summary } = round;
    const on = { again: (tap: SwitchTap) => this.playAgain(tap), leave: () => this.quit() };
    if (day) {
      const stars = starsFor(profitOf(summary), day);
      recordDay(day, stars);
      this.receipt = showDayReceipt(this, day, { ...summary, playedMs: round.playedMs }, stars, on);
    } else {
      const game = { ...summary, at: Date.now(), playedMs: Math.round(round.playedMs) };
      const [best] = bestGames();
      recordGame(game);
      this.receipt = showGameReceipt(this, game, round.tooManyMissed, best, on);
    }
  }

  private goTo(station: Station): void {
    this.round.goTo(station);
    this.changeView();
  }

  /** Über einen Knopf in der Station statt über die Knöpfe unten. */
  private switchTo(station: Station, tap: SwitchTap | null): void {
    this.switchTap = tap;
    // Mit der Leertaste geht das auch, während Details offen sind.
    this.details.close();
    this.goTo(station);
  }

  private startCutting(): void {
    this.round.startCutting();
    this.changeView();
  }

  private changeView(): void {
    const { station, cutting } = this.round;
    // Was ein anderer Finger noch hält, bleibt nicht an der alten Station hängen.
    this.releaseAll();
    this.cut.leave();
    this.cut.layer.setVisible(cutting);
    for (const name of STATIONS) this.views[name].layer.setVisible(name === station && !cutting);
  }

  /** Die ganze Szene hält an, auch Meldungen und Bewegungen. Gezeichnet wird sie weiter. */
  private pauseGame(): void {
    if (this.pause.page || this.hints.hint || this.round.over) return;
    this.releaseAll();
    this.pause.open();
    this.scene.pause();
  }

  private resumeGame(tap: SwitchTap | null): void {
    this.pause.close();
    this.goOn(tap);
  }

  /** Erklärt etwas beim ersten Mal. Auch dabei steht alles still. */
  private explain(hint: Hint, about: Subject): void {
    this.releaseAll();
    this.details.close();
    this.hints.show(hint, about);
    this.scene.pause();
  }

  private hintRead(hint: Hint, tap: SwitchTap | null): void {
    markSeen(hint);
    if (hint === 'extras') this.finish.blinkExtras();
    this.goOn(tap);
  }

  private goOn(tap: SwitchTap | null): void {
    this.switchTap = tap;
    // Ein zweiter Finger auf einem anderen Knopf zählt nicht mehr.
    this.taps.releaseAll();
    this.scene.resume();
  }

  /** Beginnt den Tag oder das Spiel von vorn. Ein laufendes ist verworfen. */
  private playAgain(tap: SwitchTap | null): void {
    this.pause.close();
    this.scene.start('play', { day: this.day, tap: tap ?? undefined } satisfies PlayData);
  }

  private quit(): void {
    this.pause.close();
    this.scene.start(this.day ? 'map' : 'start');
  }

  private releaseAll(): void {
    this.prep.releaseAll();
    this.cut.releaseAll();
    this.finish.releaseAll();
    this.taps.releaseAll();
    this.hand.releaseAll();
  }

  /** Für Browser-Tests, siehe StartScene. */
  private report(): void {
    const { round, overSince } = this;
    const { counter, prep, cut, oven, finish, nav, missed, rush, tickets, details } = this;
    Object.assign(
      document.documentElement.dataset,
      testState(round, { counter, prep, cut, oven, finish, nav, missed, rush, tickets, details }),
      {
        mode: this.day?.id ?? 'endless',
        over: overSince === null ? '' : `sold:${round.sold}`,
        receipt: this.receipt?.text ?? '',
        landing: this.receipt?.landing ?? '',
        hand: this.hand.text,
      },
    );
  }

  private press(event: PointerEvent, point: Point): void {
    if (this.pause.page || this.hints.hint) {
      const tap = { point, time: event.timeStamp };
      const act = (this.pause.page ? this.pause : this.hints).tapAt(point, event.timeStamp);
      if (act) this.taps.press(event, point, () => act(tap));
      return;
    }
    if (this.repeatsSwitch(event, point)) return;
    const { details, round, taps } = this;
    const station = this.nav.stationAt(point);
    const ticket = this.tickets.ticketAt(point);
    const opened = details.ticket;
    details.close();
    if (this.pause.isButton(point)) {
      taps.press(event, point, () => this.pauseGame());
      return;
    }
    if (round.cutting && this.cut.isDoneButton(point)) {
      // Erst das Loslassen zählt: Ein Wisch darf auch auf dem Knopf beginnen.
      const tap = { point, time: event.timeStamp };
      taps.press(event, point, () => this.switchTo('prep', tap));
    }
    if (station) {
      this.goTo(station);
      return;
    }
    if (ticket && ticket !== opened) {
      taps.press(event, point, () => {
        // Inzwischen kann ein anderer Finger diese Bestellung abkassiert haben.
        if (round.rail.tickets.includes(ticket)) details.open(ticket);
      });
    }
    // Wer Details schließt, will nicht zugleich etwas in der Station dahinter auslösen.
    if (opened) return;
    if (round.cutting) {
      // Ein Wisch darf auch auf einem Zettel beginnen.
      this.cut.press(event, point);
      return;
    }
    // Auch durch die fertige Pizza: Der Rand mit den Markierungen liegt dicht unter den Zetteln.
    if (point.y >= NAV_TOP || (point.y < HEADER_BOTTOM && round.station !== 'finish')) return;
    const act = this.views[round.station].tapAt(point, event.timeStamp);
    if (act) taps.press(event, point, act);
    else if (round.station === 'prep') this.prep.press(event, point);
    // Ein Schnitt darf auch auf „Einpacken“ beginnen.
    if (round.station === 'finish') this.finish.press(event, point);
  }

  /** Wer einen Knopf doppelt antippt, meint nicht den, der nach dem Wechsel dort liegt. */
  private repeatsSwitch({ timeStamp }: PointerEvent, { x, y }: Point): boolean {
    const { switchTap } = this;
    return (
      switchTap !== null &&
      timeStamp - switchTap.time <= DOUBLE_TAP_MS &&
      Math.hypot(x - switchTap.point.x, y - switchTap.point.y) <= SAME_SPOT
    );
  }

  /** Am Fenster statt am Canvas: So reißt das Wischen neben dem Spielfeld nicht ab. */
  private listen(): void {
    const listeners = new AbortController();
    const { signal } = listeners;
    const release = (event: PointerEvent) => {
      this.hand.release(event.pointerId);
      // Nur ein echtes Loslassen zählt, ein Abbruch durch das System nicht.
      const point = event.type === 'pointerup' ? toField(this.scale, event) : null;
      this.taps.release(event.pointerId, point);
      this.prep.release(event.pointerId, point);
      this.cut.release(event.pointerId, point);
      this.finish.release(event.pointerId, point);
    };
    const press = (event: PointerEvent) => {
      const point = toField(this.scale, event);
      if (this.round.over) {
        this.pressAtEnd(event, point);
        return;
      }
      // Ein neuer erster Finger heißt: Kein anderer liegt mehr auf, auch wenn sein Loslassen fehlt.
      if (event.isPrimary) this.releaseAll();
      this.hand.press(event.pointerId);
      this.press(event, point);
    };
    const move = (event: PointerEvent) => {
      // Das Loslassen kann verloren gehen, etwa bei einem Fensterwechsel oder Anruf.
      if (event.buttons === 0) return release(event);
      const point = toField(this.scale, event);
      this.taps.move(event.pointerId, point);
      this.prep.move(event.pointerId, point);
      this.cut.move(event.pointerId, point);
      this.finish.move(event.pointerId, point);
    };
    window.addEventListener('pointerdown', press, { signal });
    window.addEventListener('pointermove', move, { signal });
    window.addEventListener('pointerup', release, { signal });
    window.addEventListener('pointercancel', release, { signal });
    window.addEventListener('keydown', (event) => !event.repeat && this.key(event), {
      signal,
    });
    // Nach einem Anruf oder Blick in eine andere App soll nichts ohne den Spieler weiterlaufen.
    document.addEventListener('visibilitychange', () => document.hidden && this.pauseGame(), {
      signal,
    });
    this.events.once(Scenes.Events.SHUTDOWN, () => listeners.abort());
  }

  private key({ code, timeStamp }: KeyboardEvent): void {
    if (this.round.over) {
      if (code === 'Space' && !this.day && !this.locked) this.playAgain(null);
      return;
    }
    if (this.hints.hint) {
      if (code === 'Space') this.hints.confirm(timeStamp);
      return;
    }
    if (this.pause.page) {
      if (code !== 'Escape') return;
      this.taps.releaseAll();
      this.pause.back();
      return;
    }
    if (code === 'Escape' && !this.round.cutting) {
      this.pauseGame();
      return;
    }
    const station = STATIONS[Number(/^(?:Digit|Numpad)([1-4])$/.exec(code)?.[1]) - 1];
    if (station) {
      this.details.close();
      this.goTo(station);
    }
    const { station: current, cutting } = this.round;
    if (code !== 'Space' || cutting) return;
    if (current === 'prep') this.prep.bake();
    if (current === 'finish') this.finish.pressButton(timeStamp);
  }

  private pressAtEnd(event: PointerEvent, point: Point): void {
    if (this.locked) return;
    const act = this.receipt?.tapAt(point);
    const tap = { point, time: event.timeStamp };
    if (act) this.taps.press(event, point, () => act(tap));
  }

  private get locked(): boolean {
    return this.overSince === null || this.time.now - this.overSince < RESTART_LOCK_MS;
  }
}
