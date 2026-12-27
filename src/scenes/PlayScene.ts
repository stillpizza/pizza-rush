import { Scene, Scenes, type GameObjects } from 'phaser';
import { positionOf, type Point } from '../core/flight';
import { isDone, stageOf } from '../core/oven';
import { Round } from '../core/round';
import { STATIONS, type Station } from '../core/stations';
import { music } from '../music';
import { toField, useSharpCamera } from '../screen';
import { speaker } from '../sound';
import { CounterView } from './CounterView';
import { showGameOver } from './gameOver';
import { MoneyView } from './MoneyView';
import { OvenView } from './OvenView';
import { PrepView } from './PrepView';
import { NAV_TOP, StationNav } from './StationNav';
import { Taps } from './Taps';
import { HEADER_BOTTOM, TicketBar } from './TicketBar';
import { TicketDetails } from './TicketDetails';

/** Wer beim Spielende noch tippt oder wischt, soll das Ergebnis nicht wegtippen. */
const RESTART_LOCK_MS = 1000;

/** Was jede Station können muss. Nur die gewählte ist zu sehen. */
interface StationView {
  readonly layer: GameObjects.Layer;
  /** Was ein Tipp an dieser Stelle bewirkt. */
  tapAt(point: Point): (() => void) | null;
  update(): void;
}

export class PlayScene extends Scene {
  private round!: Round;
  private counter!: CounterView;
  private prep!: PrepView;
  private oven!: OvenView;
  private views!: Record<Station, StationView>;
  private nav!: StationNav;
  private tickets!: TicketBar;
  private details!: TicketDetails;
  private money!: MoneyView;
  private taps!: Taps;
  /** Seit wann das Endbild steht. */
  private overSince: number | null = null;
  /** Die Schalter auf dem Endbild. */
  private switched: (point: Point) => boolean = () => false;

  constructor() {
    super('play');
  }

  create(): void {
    useSharpCamera(this.cameras.main);
    this.round = new Round(Math.random, (cue, detail) => speaker.play(cue, detail));
    this.overSince = null;
    this.switched = () => false;

    this.taps = new Taps();
    this.counter = new CounterView(this, this.round);
    this.prep = new PrepView(this, this.round, () => this.money.alarm());
    this.oven = new OvenView(this, this.round);
    this.views = { counter: this.counter, prep: this.prep, oven: this.oven };
    this.details = new TicketDetails(this, this.round);
    this.tickets = new TicketBar(this, this.round);
    this.nav = new StationNav(this, this.round);
    this.money = new MoneyView(this, this.round);
    this.goTo('counter');
    this.listen();
    music.start();
    document.documentElement.dataset.scene = 'play';
  }

  override update(_time: number, delta: number): void {
    this.round.advance(delta);
    for (const station of STATIONS) this.views[station].update();
    this.tickets.update();
    this.details.update();
    this.nav.update();
    this.money.update();
    if (this.round.over && this.overSince === null) {
      this.overSince = this.time.now;
      this.details.close();
      music.stop();
      this.switched = showGameOver(this, this.round.sold, RESTART_LOCK_MS);
    }
    this.report();
  }

  private goTo(station: Station): void {
    this.round.station = station;
    // Was ein anderer Finger noch hält, bleibt nicht an der alten Station hängen.
    this.prep.releaseAll();
    this.taps.releaseAll();
    for (const name of STATIONS) this.views[name].layer.setVisible(name === station);
  }

  /** Für Browser-Tests, siehe StartScene. */
  private report(): void {
    const { round } = this;
    const { dough, oven } = round;
    Object.assign(document.documentElement.dataset, {
      station: round.station,
      badges: this.nav.badges,
      tickets: this.tickets.key,
      details: this.details.content,
      waiting: round.queue.waiting.length,
      offer: this.counter.offer,
      accept: this.counter.accept.text,
      bill: this.counter.bill,
      flying: round.flying
        .map((item) => {
          const { x, y } = positionOf(item);
          return `${item.id}:${item.kind}:${x.toFixed()}:${y.toFixed()}`;
        })
        .join(' '),
      dough: dough.present ? dough.taps : '',
      sauce: dough.present ? dough.sauced : '',
      toppings: round.toppings.length,
      lost: round.lost ?? '',
      bake: `${this.prep.button.look}: ${this.prep.button.text}`,
      oven: oven.pizzas
        .map((pizza) => `${pizza.slot}:${pizza.ticket.number}:${stageOf(pizza)}`)
        .join(' '),
      lit: oven.pizzas
        .filter(isDone)
        .map((pizza) => pizza.slot)
        .join(' '),
      note: this.oven.note,
      money: round.money,
      change: this.money.change,
      alarm: this.money.alarmed,
      over: this.overSince === null ? '' : `sold:${round.sold}`,
    });
  }

  private press(event: PointerEvent, point: Point): void {
    const { details, round, taps } = this;
    const station = this.nav.stationAt(point);
    const ticket = this.tickets.ticketAt(point);
    const opened = details.ticket;
    details.close();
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
    if (opened || point.y >= NAV_TOP) return;
    if (point.y >= HEADER_BOTTOM) {
      const act = this.views[round.station].tapAt(point);
      if (act) {
        taps.press(event, point, act);
        return;
      }
    }
    // Ein Wisch darf auch oben auf einem Zettel beginnen.
    if (round.station === 'prep') this.prep.press(event, point);
  }

  /** Am Fenster statt am Canvas: So reißt das Wischen neben dem Spielfeld nicht ab. */
  private listen(): void {
    const listeners = new AbortController();
    const { signal } = listeners;
    const release = (event: PointerEvent) => {
      // Nur ein echtes Loslassen zählt, ein Abbruch durch das System nicht.
      const point = event.type === 'pointerup' ? toField(this.scale, event) : null;
      this.taps.release(event.pointerId, point);
      this.prep.release(event.pointerId, point);
    };
    const press = (event: PointerEvent) => {
      const point = toField(this.scale, event);
      if (this.round.over) {
        if (!this.switched(point)) this.restart();
        return;
      }
      // Ein neuer erster Finger heißt: Kein anderer liegt mehr auf, auch wenn sein Loslassen fehlt.
      if (event.isPrimary) {
        this.taps.releaseAll();
        this.prep.releaseAll();
      }
      this.press(event, point);
    };
    const move = (event: PointerEvent) => {
      // Das Loslassen kann verloren gehen, etwa bei einem Fensterwechsel oder Anruf.
      if (event.buttons === 0) return release(event);
      const point = toField(this.scale, event);
      this.taps.move(event.pointerId, point);
      this.prep.move(event.pointerId, point);
    };
    window.addEventListener('pointerdown', press, { signal });
    window.addEventListener('pointermove', move, { signal });
    window.addEventListener('pointerup', release, { signal });
    window.addEventListener('pointercancel', release, { signal });
    window.addEventListener('keydown', (event) => !event.repeat && this.key(event.code), {
      signal,
    });
    this.events.once(Scenes.Events.SHUTDOWN, () => listeners.abort());
  }

  private key(code: string): void {
    if (this.round.over) {
      if (code === 'Space') this.restart();
      return;
    }
    const station = STATIONS[Number(/^(?:Digit|Numpad)([1-3])$/.exec(code)?.[1]) - 1];
    if (station) {
      this.details.close();
      this.goTo(station);
    }
    if (code === 'Space' && this.round.station === 'prep') this.prep.bake();
  }

  private restart(): void {
    if (this.overSince === null || this.time.now - this.overSince < RESTART_LOCK_MS) return;
    this.scene.restart();
  }
}
