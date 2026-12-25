import { Scene, Scenes, type GameObjects } from 'phaser';
import { positionOf, type Point } from '../core/flight';
import { stageOf, type BakingPizza } from '../core/oven';
import { Round, type LostReason, type Served } from '../core/round';
import { addImage } from '../images';
import { music } from '../music';
import { HEIGHT, toField, useSharpCamera, WIDTH } from '../screen';
import { speaker } from '../sound';
import { t } from '../texts';
import { AirSpace } from './AirSpace';
import { showGameOver } from './gameOver';
import { BakeBars } from './BakeBars';
import { TEXT, TITLE_FONT } from './look';
import { MoneyView } from './MoneyView';
import { OrderSlip } from './OrderSlip';
import { OvenView } from './OvenView';
import { createPizza } from './pizza';
import { reviewKey, showResult } from './result';
import { WorkSurface } from './WorkSurface';

/** Wer beim Spielende noch tippt oder wischt, soll das Ergebnis nicht wegtippen. */
const RESTART_LOCK_MS = 1000;

export class PlayScene extends Scene {
  private round!: Round;
  private air!: AirSpace;
  private oven!: OvenView;
  private bars!: BakeBars;
  private work!: WorkSurface;
  private slip!: OrderSlip;
  private money!: MoneyView;
  private message!: GameObjects.Text;
  /** Hinweis, der gerade zu sehen ist. */
  private lost: LostReason | null = null;
  /** Das letzte Ergebnis. Ein neues ersetzt es. */
  private shownResult: GameObjects.Container | null = null;
  private result = '';
  /** Bewertung, solange sie zu sehen ist. */
  private review = '';
  /** Preis und Trinkgeld, solange die Bewertung zu sehen ist. */
  private income = '';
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
    this.lost = null;
    this.shownResult = null;
    this.result = '';
    this.review = '';
    this.income = '';
    this.overSince = null;
    this.switched = () => false;

    // Reicht nur knapp unter Kopfzeile und Ofen, verdeckte Fläche kostet auch Bildrate.
    addImage(this, 'background', WIDTH / 2, 345);
    // Ofen und Arbeitsfläche sind ein Bild: Als Einzelteile kosten sie spürbar Bildrate.
    addImage(this, 'counter', WIDTH / 2, 713).setDepth(3);
    addImage(this, 'header', WIDTH / 2, 60).setDepth(3);
    this.air = new AirSpace(
      this,
      this.round,
      () => this.showSliced(),
      (kind, index) => this.work.land(kind, index),
    );
    this.oven = new OvenView(
      this,
      this.round,
      () => this.shovel(),
      (pizza, served) => this.showServed(pizza, served),
    );
    this.bars = new BakeBars(this, this.round);
    this.work = new WorkSurface(
      this,
      this.round,
      () => this.money.alarm(),
      () => this.oven.useShovel(),
    );
    this.slip = new OrderSlip(this);
    this.money = new MoneyView(this, this.round);
    this.message = this.add
      .text(WIDTH / 2, 330, '', {
        ...TITLE_FONT,
        fontSize: '44px',
        color: TEXT.light,
        stroke: TEXT.outline,
        strokeThickness: 8,
      })
      .setOrigin(0.5)
      .setDepth(7);
    this.showOrder();
    this.listen();
    music.start();
    document.documentElement.dataset.scene = 'play';
  }

  override update(_time: number, delta: number): void {
    this.round.advance(delta);
    if (this.lost && !this.round.lost) {
      this.lost = null;
      this.message.setText('');
      this.showOrder();
    }
    this.air.update();
    this.oven.update();
    this.bars.update();
    this.work.update();
    this.money.update();
    if (this.round.over && this.overSince === null) {
      this.overSince = this.time.now;
      music.stop();
      this.switched = showGameOver(this, this.round.sold, RESTART_LOCK_MS);
    }
    this.report();
  }

  /** Für Browser-Tests, siehe StartScene. */
  private report(): void {
    const { round } = this;
    const { dough, oven } = round;
    Object.assign(document.documentElement.dataset, {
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
      oven: oven.pizzas.map((pizza) => `${pizza.slot}:${stageOf(pizza)}`).join(' '),
      arrows: this.oven.arrows,
      bars: this.bars.key,
      result: this.result,
      order: this.slip.key,
      wish: round.order.stage,
      wishes: oven.pizzas.map((pizza) => `${pizza.slot}:${pizza.order.stage}`).join(' '),
      review: this.review,
      income: this.income,
      money: round.money,
      change: this.money.change,
      alarm: this.money.alarmed,
      over: this.overSince === null ? '' : `sold:${round.sold}`,
    });
  }

  /** Am Fenster statt am Canvas: So reißt das Wischen neben dem Spielfeld nicht ab. */
  private listen(): void {
    const listeners = new AbortController();
    const { signal } = listeners;
    const release = (event: PointerEvent) => {
      // Nur ein echtes Loslassen zählt, ein Abbruch durch das System nicht.
      const point = event.type === 'pointerup' ? toField(this.scale, event) : null;
      this.work.release(event.pointerId, point);
      this.oven.release(event.pointerId, point);
      this.air.release(event.pointerId, point);
    };
    const press = (event: PointerEvent) => {
      if (this.round.over) {
        if (!this.switched(toField(this.scale, event))) this.restart();
        return;
      }
      // Ein neuer erster Finger heißt: Kein anderer liegt mehr auf, auch wenn sein Loslassen fehlt.
      if (event.isPrimary) {
        this.work.releaseAll();
        this.oven.releaseAll();
        this.air.releaseAll();
      }
      const point = toField(this.scale, event);
      if (this.oven.press(event, point) || this.work.press(event, point)) return;
      this.air.press(event, point);
    };
    const move = (event: PointerEvent) => {
      // Das Loslassen kann verloren gehen, etwa bei einem Fensterwechsel oder Anruf.
      if (event.buttons === 0) return release(event);
      const point = toField(this.scale, event);
      this.work.move(event.pointerId, point);
      this.oven.move(event.pointerId, point);
      this.air.move(event.pointerId, point);
    };
    window.addEventListener('pointerdown', press, { signal });
    window.addEventListener('pointermove', move, { signal });
    window.addEventListener('pointerup', release, { signal });
    window.addEventListener('pointercancel', release, { signal });
    window.addEventListener(
      'keydown',
      (event) => {
        if (event.code !== 'Space' || event.repeat) return;
        if (this.round.over) this.restart();
        else this.oven.useShovel();
      },
      { signal },
    );
    this.events.once(Scenes.Events.SHUTDOWN, () => listeners.abort());
  }

  private restart(): void {
    if (this.overSince === null || this.time.now - this.overSince < RESTART_LOCK_MS) return;
    this.scene.restart();
  }

  private showSliced(): void {
    this.showOrder();
    const { lost, toppings } = this.round;
    if (!lost || this.lost) return;
    this.lost = lost;
    this.message.setText(t(`play.${lost}`));
    const { root } = createPizza(this, toppings);
    this.tweens.add({
      targets: root,
      angle: 35,
      y: HEIGHT + 80,
      duration: 700,
      ease: 'Quad.easeIn',
      onComplete: () => root.destroy(),
    });
  }

  private shovel(): boolean {
    const pizza = this.round.shovel();
    if (!pizza) return false;
    this.oven.insert(pizza);
    this.showOrder();
    return true;
  }

  private showServed(pizza: BakingPizza, served: Served): void {
    this.result = `${served.sold ? 'sold' : 'failed'}:${served.stage}`;
    this.review = reviewKey(served.review);
    this.income = `${served.price}+${served.tip}`;
    if (this.shownResult) {
      this.tweens.killTweensOf(this.shownResult);
      this.shownResult.destroy();
    }
    this.shownResult = showResult(this, served, pizza.order.stage, () => {
      this.review = '';
      this.income = '';
    });
  }

  private showOrder(): void {
    this.slip.show(this.round.order, this.round.toppings);
  }
}
