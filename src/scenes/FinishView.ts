import type { GameObjects, Scene } from 'phaser';
import {
  markAlong,
  markAngle,
  readChord,
  shareOf,
  Swipe,
  cutsFor,
  warmth,
  type BakedPizza,
  type Chord,
  type Circle,
} from '../core/board';
import { DOUBLE_TAP_MS, DoubleTap, Press } from '../core/doubleTap';
import type { Point } from '../core/flight';
import type { Garnish } from '../core/ingredients';
import type { Round } from '../core/round';
import type { Ticket } from '../core/tickets';
import { CRUST_RADIUS } from '../core/spread';
import { addImage, type ImageName } from '../images';
import type { Recipe } from '../pizza/paint';
import { FIELD } from '../pizza/relief';
import { PIXELS, WIDTH } from '../screen';
import { VARIANT } from '../variante';
import { t } from '../texts';
import { ExtraShelf } from './ExtraShelf';
import { HEAT, addText, CUT, LIGHT, onLayer, TEXT, YELLOW, type Own } from './look';
import { NextPizzas } from './NextPizzas';
import { Notice } from './Notice';
import { sendPizza } from './pizzaMoves';
import { painter, PizzaPicture, SAUCED } from './PizzaPicture';
import { navX } from './StationNav';
import { Strewer } from './Strewer';
import { Trails } from './Trails';
import type { SwitchTap } from './Taps';

/** Die Pizza von oben. So groß, dass man sie mit dem Daumen gut durchschneiden kann. */
export const PIZZA: Circle = { x: WIDTH / 2, y: 262, radius: CRUST_RADIUS };
const FROM_ABOVE = { width: FIELD, squash: 1, edge: 0 };
const FADE_MS = 140;
/** Die Markierungen liegen außerhalb der Pizza auf dem Blech. */
const MARK = { from: 153, to: 162, width: 7 };
const NOTICE = { x: PIZZA.x, y: 215 };

export const PACK = { x: 328, y: 495, width: 124, height: 94 };

/** Mitte des Rads im Bild des Pizzarollers, von der Bildmitte aus gemessen. */
const WHEEL = 8.25;

/**
 * So lange gilt ein Tipp auf „Abkassieren“ noch als zweiter Tipp auf „Einpacken“. Kürzer als ein
 * Doppeltipp sonst: Zu sehen ist der Knopf sofort, und wer ihn meint, soll nicht vergeblich tippen.
 */
const COLLECT_LOCK_MS = 300;

/** Was unten rechts steht: einpacken, nichts zu tun oder ab zum Tresen. */
type PackButton = 'on' | 'off' | 'collect';

/** Ein Finger, der schneidet oder auf die Pizza tippt. */
interface Grip {
  readonly press: Press;
  readonly swipe: Swipe;
  /** Die Pizza unter dem Finger. */
  readonly ticket: Ticket | null;
}

interface PizzaOnBoard {
  ticket: Ticket;
  picture: PizzaPicture;
  /** So viele Schnitte sind schon zu sehen. */
  cuts: number;
}

const isOnPizza = ({ x, y }: Point, margin = 0) =>
  Math.hypot(x - PIZZA.x, y - PIZZA.y) <= PIZZA.radius + margin;

/** Punkt in dieser Richtung ab der Senkrechten, so weit von der Mitte der Pizza entfernt. */
export function toward(angle: number, distance: number): Point {
  const turned = (angle * Math.PI) / 180;
  return {
    x: PIZZA.x + Math.sin(turned) * distance,
    y: PIZZA.y - Math.cos(turned) * distance,
  };
}

/** Was man ihr ansieht. In welcher Reihenfolge geschnitten wurde, sieht man nicht. */
const recipeOf = ({ ticket, stage, toppings, cuts, strokes }: BakedPizza): Recipe => ({
  ...SAUCED,
  stage,
  toppings,
  cuts: [...cuts]
    .sort((a, b) => a - b)
    .map((mark) => markAngle(ticket.customer.order.pieces, mark)),
  strewn: strokes.filter(({ landed, visible }) => landed && visible),
});

/** Anrichten: die Pizza von oben schneiden, Extras darüberstreuen und einpacken. */
export class FinishView {
  readonly layer: GameObjects.Layer;
  readonly notice: Notice;
  readonly next: NextPizzas;
  private readonly own: Own;
  private readonly trails: Trails;
  private readonly grips = new Map<number, Grip>();
  private readonly doubleTap = new DoubleTap<Ticket>();
  private readonly shelf: ExtraShelf;
  private readonly strewer: Strewer;
  private pizza: PizzaOnBoard | null = null;
  private readonly marks: GameObjects.Graphics;
  private readonly wheel: GameObjects.Image;
  /** Wofür die Markierungen gezeichnet sind. Null heißt: neu zeichnen. */
  private marked: string | null = null;
  /** Wann zuletzt eine Pizza eingepackt wurde, in der Zeit der Eingaben. */
  private packedAt = -Infinity;
  private readonly nothing: GameObjects.Text;
  private readonly packButton: GameObjects.Image;
  private readonly packLabel: GameObjects.Text;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
    /** Wechselt zum Tresen. Ohne Tipp war es die Leertaste. */
    private readonly toCounter: (tap: SwitchTap | null) => void,
    /** Erklärt beim ersten Mal, was ganz fehlt. Dann ist noch nichts eingepackt. */
    private readonly remind: (pizza: BakedPizza) => boolean,
  ) {
    this.layer = scene.add.layer();
    this.own = onLayer(this.layer);
    const { own } = this;
    own(addImage(scene, 'finish', WIDTH / 2, 315.5));
    this.nothing = own(
      addText(scene, PIZZA.x, PIZZA.y, t('finish.nothing'), 'heading', TEXT.light),
    );
    this.marks = own(scene.add.graphics().setDepth(3));
    this.packButton = own(addImage(scene, 'pack-off', PACK.x, PACK.y).setDepth(2));
    this.packLabel = own(
      addText(scene, PACK.x, PACK.y + 28, t('finish.pack'), 'strong', TEXT.muted).setDepth(2),
    );
    this.wheel = own(addImage(scene, 'wheel', 0, 0).setDepth(5).setVisible(false));
    this.trails = new Trails(scene, own);
    this.notice = new Notice(scene, own);
    this.next = new NextPizzas(scene, own);
    this.shelf = new ExtraShelf(scene, own);
    const picture = () => this.pizza?.picture ?? null;
    this.strewer = new Strewer(scene, round, own, this.shelf, this.notice, PIZZA, picture);
  }

  /** Was unten rechts gerade steht. */
  get button(): PackButton {
    const { board, ready } = this.round;
    if (board.current) return 'on';
    return ready.length > 0 ? 'collect' : 'off';
  }

  /** Sind gerade Markierungen und Roller zu sehen? Für Browser-Tests. */
  get marksVisible(): boolean {
    return this.wheel.visible;
  }

  /** Was gerade gemalt zu sehen ist, für Browser-Tests. */
  get look(): string {
    return this.pizza?.picture.key ?? '';
  }

  /** Wie viel Prozent jeder Portion schon auf der Pizza sind, für Browser-Tests, etwa „rocket:52“. */
  get shares(): string {
    const { current } = this.round.board;
    if (!current) return '';
    return current.extras
      .map((kind) => `${kind}:${Math.round(shareOf(current, kind) * 100)}`)
      .join(' ');
  }

  /** Was ein Tipp an dieser Stelle bewirkt. Alles andere ist Wischen, Ziehen oder Doppeltippen. */
  tapAt({ x, y }: Point, time: number): (() => void) | null {
    const { width, height } = PACK;
    const hit = Math.abs(x - PACK.x) <= width / 2 && Math.abs(y - PACK.y) <= height / 2;
    if (!hit) return null;
    if (this.button === 'collect') return () => this.collect(time, { point: { x, y }, time });
    return () => {
      // Wer aus Gewohnheit doppelt tippt, packt nicht gleich die nächste Pizza mit ein.
      if (time - this.packedAt <= DOUBLE_TAP_MS) return;
      this.pack(time);
    };
  }

  press({ pointerId: pointer, timeStamp }: PointerEvent, point: Point): void {
    const extra = this.shelf.kindAt(point);
    if (extra) {
      this.strewer.press(pointer, extra, point, timeStamp, NOTICE);
      return;
    }
    const ticket = isOnPizza(point) ? (this.round.board.current?.ticket ?? null) : null;
    const press = new Press(point, timeStamp);
    this.grips.set(pointer, { press, swipe: new Swipe(point, PIZZA), ticket });
    this.trails.start(pointer, point);
  }

  move(pointer: number, point: Point): void {
    this.strewer.move(pointer, point);
    const grip = this.grips.get(pointer);
    if (!grip) return;
    grip.press.move(point);
    this.trails.move(pointer, point);
    if (!grip.press.isTap && this.wheel.visible) this.rollTo(point);
    const chord = grip.swipe.move(point);
    if (chord) this.cutAlong(chord);
  }

  /** Ohne Punkt ist das Loslassen verloren gegangen, dann passiert nichts. */
  release(pointer: number, point: Point | null): void {
    this.strewer.release(pointer, point);
    const held = this.grips.get(pointer);
    if (!held) return;
    if (point) this.move(pointer, point);
    this.grips.delete(pointer);
    this.trails.release(pointer);
    const { press, ticket, swipe } = held;
    const chord = swipe.end();
    if (point && press.isTap) {
      if (ticket && this.doubleTap.tap(ticket, press.time)) this.cutNext(ticket);
    } else if (point && chord) this.cutAlong(chord);
    this.marked = null;
  }

  releaseAll(): void {
    for (const pointer of [...this.grips.keys()]) this.release(pointer, null);
    this.strewer.releaseAll();
  }

  /** Drückt den Knopf unten rechts mit der Leertaste. */
  pressButton(time: number): void {
    if (this.button === 'collect') this.collect(time, null);
    else this.pack(time);
  }

  private collect(time: number, tap: SwitchTap | null): void {
    // Wer „Einpacken“ doppelt antippt, will nicht gleich zum Tresen.
    if (time - this.packedAt > COLLECT_LOCK_MS) this.toCounter(tap);
  }

  /** Lässt die bestellten Extras kurz blinken. */
  blinkExtras(): void {
    const order = this.round.board.current?.ticket.customer.order;
    if (order) this.shelf.blink(order.garnishes);
  }

  /** Dort steht dieses Extra, wenn es gerade zur Wahl steht. */
  homeOf(kind: Garnish): Point | null {
    return this.shelf.homeOf(kind);
  }

  /** Welche Extras gerade blinken, für Browser-Tests. */
  get blinks(): string {
    return this.shelf.blinks;
  }

  /** Bringt die Pizza im Karton zum Tresen, egal was noch fehlt. */
  private pack(time: number): void {
    const { scene, pizza } = this;
    const { current } = this.round.board;
    if (current && this.remind(current)) return;
    if (!this.round.pack()) return;
    this.packedAt = time;
    // Was ein anderer Finger noch hält, war für diese Pizza gedacht und nicht für die nächste.
    this.releaseAll();
    this.strewer.reset();
    if (!pizza) return;
    this.pizza = null;
    this.notice.hide();
    scene.tweens.add({
      targets: pizza.picture.root.setDepth(6),
      x: PACK.x,
      y: PACK.y - 12,
      scale: 0.16,
      duration: 200,
      ease: 'Quad.easeIn',
      onComplete: () => {
        pizza.picture.root.destroy();
        const carton = scene.add.container(PACK.x, PACK.y - 12, [
          addImage(scene, 'carton', 0, 0, 0.75),
        ]);
        sendPizza(scene, carton, navX('counter'));
      },
    });
    // Schon die nächste Berührung gilt der nächsten Pizza und ihren Extras.
    this.update(0);
  }

  private readonly steam: GameObjects.Image[] = [];
  private heat: GameObjects.Graphics | null = null;
  private heatLabel: GameObjects.Text | null = null;

  /** Nur im Prototyp: Dampf und ein Streifen oben links zeigen, wie warm die Pizza noch ist. */
  private showWarmth(current: BakedPizza | null): void {
    const { scene, own } = this;
    this.heat ??= own(scene.add.graphics().setDepth(3));
    this.heatLabel ??= own(addText(scene, 30, 103, '', 'small', TEXT.dark).setDepth(3));
    while (this.steam.length < 7)
      this.steam.push(
        own(addImage(scene, 'smoke', 0, 0).setTintMode(1).setTint(HEAT.steam).setDepth(4)),
      );
    const warm = current ? warmth(current.cooling) : 0;
    this.steam.forEach((puff, index) => {
      const rise = (scene.time.now / 2600 + index / 7) % 1;
      puff
        .setPosition(
          PIZZA.x + Math.sin(index * 2.4) * 85 + 9 * Math.sin(scene.time.now / 500 + index),
          PIZZA.y + 50 - rise * 150,
        )
        .setScale((0.7 + rise * 1.1) / PIXELS)
        .setAlpha(Math.sin(rise * Math.PI) * 0.42 * warm);
    });
    this.heat.clear();
    this.heatLabel.setVisible(!!current).setText(warm > 0 ? 'Warm' : 'Kalt');
    if (!current) return;
    const color = warm > 0.5 ? HEAT.hot : warm > 0.25 ? HEAT.warm : HEAT.cool;
    this.heat.fillStyle(HEAT.frame).fillRoundedRect(23, 118, 14, 76, 7);
    if (warm > 0) {
      const height = Math.max(10, 72 * warm);
      this.heat.fillStyle(color).fillRoundedRect(25, 192 - height, 10, height, 5);
    }
  }

  update(ms: number): void {
    const { current } = this.round.board;
    if (VARIANT === 'b') this.showWarmth(current);
    if (current) this.show(current);
    this.shelf.update(ms, current, (kind) => this.strewer.isAway(kind));
    this.strewer.update(ms);
    this.next.update(this.round.board.pizzas.slice(1).map(({ ticket }) => ticket));
    this.nothing.setVisible(!current);
    this.updateButton();
    this.updateMarks(current);
    this.trails.update();
  }

  private updateButton(): void {
    const { button, packButton, packLabel } = this;
    const image = ({ on: 'pack', off: 'pack-off', collect: 'pack-collect' } as const)[button];
    if (packButton.texture.key === image) return;
    packButton.setTexture(image satisfies ImageName);
    const collect = button === 'collect';
    packLabel
      .setText(t(collect ? 'finish.collect' : 'finish.pack'))
      .setColor({ on: TEXT.dark, off: TEXT.muted, collect: TEXT.light }[button])
      .setY(PACK.y + (collect ? -2 : 28));
  }

  private cutAlong(chord: Chord): void {
    const { current } = this.round.board;
    const read = readChord(chord, PIZZA);
    if (!current || read === 'short') return;
    if (read === 'offCenter') this.notice.show(t('finish.offCenter'), NOTICE);
    else this.cut(markAlong(current, read));
  }

  /** @param ticket die angetippte Pizza, inzwischen kann ein anderer Finger sie eingepackt haben */
  private cutNext(ticket: Ticket): void {
    const { board } = this.round;
    if (board.current?.ticket === ticket) this.cut(board.nextMark ?? 0);
  }

  private cut(mark: number): void {
    if (this.round.board.cut(mark) === 'cut') this.notice.hide();
    else this.notice.show(t('finish.already'), NOTICE);
  }

  /** Legt die Pizza aufs Blech und zeigt, was seit dem letzten Bild dazukam. */
  private show(current: BakedPizza): void {
    const { scene } = this;
    if (this.pizza?.ticket !== current.ticket) {
      const picture = new PizzaPicture(scene, FROM_ABOVE);
      this.own(picture.root.setPosition(PIZZA.x, PIZZA.y).setDepth(1));
      scene.tweens.add({ targets: picture.root, scale: { from: 0.8, to: 1 }, duration: 160 });
      this.pizza = { ticket: current.ticket, picture, cuts: 0 };
    }
    const { pizza } = this;
    const { pieces } = current.ticket.customer.order;
    for (; pizza.cuts < current.cuts.length; pizza.cuts++) {
      this.addCut(pizza.picture, markAngle(pieces, current.cuts[pizza.cuts]!));
    }
    const visible = this.round.station === 'finish';
    pizza.picture.show(recipeOf(current), visible ? 'now' : 'ahead', FADE_MS);
    // Den nächsten Schnitt und die nächste Pizza schon malen, solange nichts anderes ansteht.
    const { nextMark, pizzas } = this.round.board;
    if (nextMark !== null) {
      painter.want(recipeOf({ ...current, cuts: [...current.cuts, nextMark] }), 'ahead');
    }
    // Wer schnell einpackt, soll kein leeres Blech sehen.
    if (pizzas[1]) painter.want(recipeOf(pizzas[1]), visible ? 'now' : 'ahead');
  }

  /** Bis der Spalt gemalt ist, liegt dort ein Strich: außen heller Teig, innen das Blech. */
  private addCut(picture: PizzaPicture, angle: number): void {
    const { scene } = this;
    const length = PIZZA.radius * 2 - 3;
    const cut = scene.add
      .container(0, 0, [
        scene.add.rectangle(0, 0, 5, length, CUT.dough, 0.75),
        scene.add.rectangle(0, 0, 2.6, length, CUT.tray),
      ])
      .setAngle(angle);
    picture.add([cut], ({ cuts = [] }) => cuts.includes(angle));
    scene.tweens.add({ targets: cut, scaleY: { from: 0.1, to: 1 }, duration: 110 });
  }

  /** Gelbe Striche, wo noch geschnitten werden muss. Am nächsten Schnitt liegt der Roller bereit. */
  private updateMarks(current: BakedPizza | null): void {
    const next = this.round.board.nextMark;
    const swiping = [...this.grips.values()].some(({ press }) => !press.isTap);
    const key = current ? `${current.ticket.number} ${current.cuts.join()}` : '';
    if (this.marked === key) return;
    this.marked = key;
    this.marks.clear();
    this.wheel.setVisible(next !== null);
    if (!current || next === null) return;
    const { pieces } = current.ticket.customer.order;
    this.marks.lineStyle(MARK.width, YELLOW).fillStyle(YELLOW);
    for (let mark = 0; mark < cutsFor(pieces); mark++) {
      if (current.cuts.includes(mark)) continue;
      for (const side of [0, 180]) {
        const angle = markAngle(pieces, mark) + side;
        const [from, to] = [toward(angle, MARK.from), toward(angle, MARK.to)];
        this.marks.lineBetween(from.x, from.y, to.x, to.y);
        for (const { x, y } of [from, to]) this.marks.fillCircle(x, y, MARK.width / 2);
      }
    }
    const angle = markAngle(pieces, next);
    this.marks.fillStyle(LIGHT, 0.95);
    for (let away = -PIZZA.radius + 8; away < 118; away += 14) {
      const { x, y } = toward(angle, away);
      this.marks.fillCircle(x, y, 2.6);
    }
    if (!swiping) this.rollTo(toward(angle, 128), 120);
  }

  private rollTo({ x, y }: Point, duration = 0): void {
    const { scene, wheel } = this;
    scene.tweens.killTweensOf(wheel);
    const target = { x: x + WHEEL, y: y + WHEEL };
    if (duration) scene.tweens.add({ targets: wheel, ...target, duration });
    else wheel.setPosition(target.x, target.y);
  }
}
