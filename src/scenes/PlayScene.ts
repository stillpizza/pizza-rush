import { Scene, Scenes, type GameObjects } from 'phaser';
import { positionOf, type Point } from '../core/flight';
import { stageOf, type BakingPizza, type TakenOut } from '../core/oven';
import { Round, type LostReason } from '../core/round';
import { t } from '../texts';
import { AirSpace } from './AirSpace';
import { FONT } from './look';
import { OrderSlip } from './OrderSlip';
import { OvenView } from './OvenView';
import { createPizza } from './pizza';
import { reviewKey, showResult } from './result';
import { WorkSurface } from './WorkSurface';

const HEADER_HEIGHT = 110;

export class PlayScene extends Scene {
  private round!: Round;
  private air!: AirSpace;
  private oven!: OvenView;
  private work!: WorkSurface;
  private slip!: OrderSlip;
  private message!: GameObjects.Text;
  /** Hinweis, der gerade zu sehen ist. */
  private lost: LostReason | null = null;
  /** Das letzte Ergebnis. Ein neues ersetzt es. */
  private shownResult: GameObjects.Container | null = null;
  private result = '';
  /** Bewertung, solange sie zu sehen ist. */
  private review = '';

  constructor() {
    super('play');
  }

  create(): void {
    const { width } = this.scale;
    this.round = new Round(Math.random);
    this.lost = null;
    this.shownResult = null;
    this.result = '';
    this.review = '';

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
      (pizza, taken) => this.showServed(pizza, taken),
    );
    this.work = new WorkSurface(this, this.round);
    this.add.rectangle(width / 2, HEADER_HEIGHT / 2, width, HEADER_HEIGHT, 0x5c150b).setDepth(3);
    this.slip = new OrderSlip(this);
    this.message = this.add
      .text(width / 2, 330, '', { ...FONT, fontSize: '40px', color: '#ffe9c7' })
      .setOrigin(0.5)
      .setDepth(7);
    this.showOrder();
    this.listen();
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
    this.work.update();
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
      result: this.result,
      order: this.slip.key,
      wish: round.order.stage,
      wishes: oven.pizzas.map((pizza) => `${pizza.slot}:${pizza.order.stage}`).join(' '),
      review: this.review,
    });
  }

  /** Am Fenster statt am Canvas: So reißt das Wischen neben dem Spielfeld nicht ab. */
  private listen(): void {
    const listeners = new AbortController();
    const { signal } = listeners;
    const release = (event: PointerEvent) => {
      // Nur ein echtes Loslassen zählt, ein Abbruch durch das System nicht.
      const point = event.type === 'pointerup' ? this.pointAt(event) : null;
      this.work.release(event.pointerId, point);
      this.oven.release(event.pointerId, point);
      this.air.release(event.pointerId, point);
    };
    const press = (event: PointerEvent) => {
      // Ein neuer erster Finger heißt: Kein anderer liegt mehr auf, auch wenn sein Loslassen fehlt.
      if (event.isPrimary) {
        this.work.releaseAll();
        this.oven.releaseAll();
        this.air.releaseAll();
      }
      const point = this.pointAt(event);
      if (this.oven.press(event, point) || this.work.press(event.pointerId, point)) return;
      this.air.press(event.pointerId, point);
    };
    const move = (event: PointerEvent) => {
      // Das Loslassen kann verloren gehen, etwa bei einem Fensterwechsel oder Anruf.
      if (event.buttons === 0) return release(event);
      const point = this.pointAt(event);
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
        if (event.code === 'Space' && !event.repeat) this.oven.useShovel();
      },
      { signal },
    );
    this.events.once(Scenes.Events.SHUTDOWN, () => listeners.abort());
  }

  private pointAt(event: PointerEvent): Point {
    return { x: this.scale.transformX(event.pageX), y: this.scale.transformY(event.pageY) };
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
      y: this.scale.height + 80,
      duration: 700,
      ease: 'Quad.easeIn',
      onComplete: () => root.destroy(),
    });
  }

  private shovel(): void {
    const pizza = this.round.shovel();
    if (!pizza) return;
    this.oven.insert(pizza);
    this.showOrder();
  }

  private showServed(pizza: BakingPizza, taken: TakenOut): void {
    this.result = `${taken.sold ? 'sold' : 'failed'}:${taken.stage}`;
    this.review = reviewKey(taken.review);
    if (this.shownResult) {
      this.tweens.killTweensOf(this.shownResult);
      this.shownResult.destroy();
    }
    this.shownResult = showResult(this, taken, pizza.order.stage, () => {
      this.review = '';
    });
  }

  private showOrder(): void {
    this.slip.show(this.round.order, this.round.toppings);
  }
}
