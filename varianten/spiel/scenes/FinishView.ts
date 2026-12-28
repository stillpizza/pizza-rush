import type { GameObjects, Scene } from 'phaser';
import {
  markAlong,
  markAngle,
  readChord,
  Swipe,
  cutsFor,
  type BakedPizza,
  type Chord,
  type Circle,
} from '../core/board';
import { DOUBLE_TAP_MS, DoubleTap, Press } from '../core/doubleTap';
import type { Point } from '../core/flight';
import { isSeasoning, type Garnish, type Seasoning, type Sprig } from '../core/ingredients';
import type { Round } from '../core/round';
import type { Ticket } from '../core/tickets';
import { CRUST_RADIUS, spreadGarnishes } from '../core/spread';
import { addImage, type ImageName } from '../images';
import type { Recipe } from '../pizza/paint';
import { FIELD } from '../pizza/relief';
import { WIDTH } from '../screen';
import { t } from '../texts';
import { addText, LIGHT, onLayer, TEXT, YELLOW } from './look';
import { Notice } from './Notice';
import { sendPizza } from './pizza';
import { painter, PizzaPicture, SAUCED } from './PizzaPicture';
import { Seasoner } from './Seasoner';
import { navX } from './StationNav';
import { Trails } from './Trails';

/** Die Pizza von oben. So groß, dass man sie mit dem Daumen gut durchschneiden kann. */
const PIZZA: Circle = { x: WIDTH / 2, y: 262, radius: CRUST_RADIUS };
const FROM_ABOVE = { width: FIELD, squash: 1, edge: 0 };
const FADE_MS = 140;
/** Die Markierungen liegen außerhalb der Pizza auf dem Blech. */
const MARK = { from: 153, to: 162, width: 7 };
const NOTICE = { x: PIZZA.x, y: 215 };

const BOWL = { x: 42, step: 76, y: 495, width: 76, height: 92 };
const PACK = { x: 311, y: 495, width: 154, height: 94 };

const GLIDE_MS = 150;

/** Mitte des Rads im Bild des Pizzarollers, von der Bildmitte aus gemessen. */
const WHEEL = 8.25;

type Grip = { press: Press } & (
  | { kind: 'swipe'; swipe: Swipe; ticket: Ticket | null }
  | { kind: Sprig; view: GameObjects.Image }
);

interface PizzaOnBoard {
  ticket: Ticket;
  picture: PizzaPicture;
  /** So viele Schnitte sind schon zu sehen. */
  cuts: number;
}

const isOnPizza = ({ x, y }: Point, margin = 0) =>
  Math.hypot(x - PIZZA.x, y - PIZZA.y) <= PIZZA.radius + margin;

/** Punkt in dieser Richtung ab der Senkrechten, so weit von der Mitte der Pizza entfernt. */
function toward(angle: number, distance: number): Point {
  const turned = (angle * Math.PI) / 180;
  return {
    x: PIZZA.x + Math.sin(turned) * distance,
    y: PIZZA.y - Math.cos(turned) * distance,
  };
}

/** Was man ihr ansieht. In welcher Reihenfolge geschnitten wurde, sieht man nicht. */
const recipeOf = ({ ticket, stage, toppings, cuts, garnishes, splashes }: BakedPizza): Recipe => ({
  ...SAUCED,
  stage,
  toppings,
  cuts: [...cuts]
    .sort((a, b) => a - b)
    .map((mark) => markAngle(ticket.customer.order.pieces, mark)),
  garnishes,
  splashes: splashes.filter(({ settled }) => settled),
});

/** Flaschen und Streuer stehen auf dem Tresen und ragen über ihren Platz hinaus. */
const BOTTLE = { y: BOWL.y - 21, scale: 0.93 };

/** Fertig: die Pizza von oben schneiden, ein Extra darauf verteilen und einpacken. */
export class FinishView {
  readonly layer: GameObjects.Layer;
  readonly notice: Notice;
  private readonly own: ReturnType<typeof onLayer>;
  private readonly trails: Trails;
  private readonly grips = new Map<number, Grip>();
  private readonly doubleTap = new DoubleTap<Garnish | Ticket>();
  private pizza: PizzaOnBoard | null = null;
  private readonly seasoner: Seasoner;
  private choice: readonly Garnish[] = [];
  private slots: { kind: Garnish; parts: GameObjects.GameObject[]; bottle?: GameObjects.Image; glow?: GameObjects.Graphics; bar?: GameObjects.Rectangle }[] = [];
  private readonly marks: GameObjects.Graphics;
  private readonly wheel: GameObjects.Image;
  /** Wofür die Markierungen gezeichnet sind. Null heißt: neu zeichnen. */
  private marked: string | null = null;
  /** Wann zuletzt ein Tipp eine Pizza eingepackt hat. */
  private packedAt = -Infinity;
  private readonly nothing: GameObjects.Text;
  private readonly packButton: GameObjects.Image;
  private readonly packLabel: GameObjects.Text;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
  ) {
    this.layer = scene.add.layer();
    this.own = onLayer(this.layer);
    const { own } = this;
    own(addImage(scene, 'finish', WIDTH / 2, 315.5));
    this.nothing = own(addText(scene, PIZZA.x, PIZZA.y, t('finish.nothing'), 22, TEXT.light));
    this.marks = own(scene.add.graphics().setDepth(3));
    this.packButton = own(addImage(scene, 'pack-off', PACK.x, PACK.y).setDepth(2));
    this.packLabel = own(
      addText(scene, PACK.x, PACK.y + 28, t('finish.pack'), 18, TEXT.muted).setDepth(2),
    );
    this.wheel = own(addImage(scene, 'wheel', 0, 0).setDepth(5).setVisible(false));
    this.trails = new Trails(scene, own);
    this.notice = new Notice(scene, own);
    this.seasoner = new Seasoner(scene, round, own, this.notice, PIZZA, () => this.pizza?.picture ?? null, (kind) => {
      const i = this.choice.indexOf(kind);
      return i < 0 ? null : { x: BOWL.x + i * BOWL.step, y: BOTTLE.y };
    });
  }

  /** Zu jeder Pizza gehört eine eigene Auswahl. */
  private updateSlots(current: BakedPizza | null): void {
    const { scene, own, seasoner } = this;
    const choice = current?.choice ?? [];
    if (choice !== this.choice) {
      this.choice = choice;
      for (const { parts } of this.slots) for (const part of parts) part.destroy();
      this.slots = choice.map((kind, i) => {
        const x = BOWL.x + i * BOWL.step;
        const label = addText(scene, x, BOWL.y + 30, t(`garnish.${kind}`), 12.5, TEXT.light);
        label.setScale(Math.min(1, 63 / label.width));
        if (!isSeasoning(kind)) {
          return { kind, parts: [addImage(scene, 'bowl-garnish', x, BOWL.y), addImage(scene, `heap-${kind}`, x, BOWL.y - 9.5), label].map((part) => own(part.setDepth(2))) };
        }
        const glow = scene.add.graphics().setVisible(false);
        glow.lineStyle(4, YELLOW).strokeRoundedRect(x - 35, BOWL.y - 63, 70, 84, 14).fillStyle(YELLOW, 0.3).fillRoundedRect(x - 35, BOWL.y - 63, 70, 84, 14);
        const bottle = addImage(scene, kind, x, BOTTLE.y, BOTTLE.scale);
        const bar = scene.add.rectangle(x - 28, BOWL.y + 39.5, 56, 3, YELLOW).setOrigin(0, 0.5);
        const parts = [addImage(scene, 'stand', x, BOWL.y), glow, bottle, addImage(scene, 'plate', x, BOWL.y + 31), bar, label].map((part) => own(part.setDepth(2)));
        return { kind, parts, bottle, glow, bar };
      });
    }
    for (const { kind, bottle, glow, bar } of this.slots) {
      if (!bottle) continue;
      const done = current!.garnishes.includes(kind);
      const chosen = seasoner.selected === kind;
      bottle.setVisible(!seasoner.away.has(kind as Seasoning)).setAlpha(done ? 0.4 : 1).setY(BOTTLE.y - (chosen ? 7 : 0));
      glow!.setVisible(chosen);
      const share = done ? 1 : (current!.poured[kind as Seasoning] ?? 0);
      bar!.setVisible(share > 0).setScale(share, 1);
    }
  }

  /** Lässt sich gerade etwas einpacken? */
  get packable(): boolean {
    return this.round.board.current !== null;
  }

  /** Sind gerade Markierungen und Roller zu sehen? Für Browser-Tests. */
  get marksVisible(): boolean {
    return this.wheel.visible;
  }

  /** Was gerade gemalt zu sehen ist, für Browser-Tests. */
  get look(): string {
    return this.pizza?.picture.key ?? '';
  }

  /** Was ein Tipp an dieser Stelle bewirkt. Alles andere ist Wischen, Ziehen oder Doppeltippen. */
  tapAt({ x, y }: Point, time: number): (() => void) | null {
    const { width, height } = PACK;
    const hit = Math.abs(x - PACK.x) <= width / 2 && Math.abs(y - PACK.y) <= height / 2;
    if (!hit) return null;
    return () => {
      // Wer aus Gewohnheit doppelt tippt, packt nicht gleich die nächste Pizza mit ein.
      if (time - this.packedAt <= DOUBLE_TAP_MS) return;
      if (this.packable) this.packedAt = time;
      this.pack();
    };
  }

  press({ pointerId: pointer, timeStamp }: PointerEvent, point: Point): void {
    const press = new Press(point, timeStamp);
    const garnish = this.garnishAt(point);
    if (garnish && isSeasoning(garnish)) {
      this.seasoner.press(pointer, garnish, point, timeStamp);
      return;
    }
    if (isOnPizza(point) && this.seasoner.tapPizza(point)) return;
    if (garnish) {
      const view = this.own(addImage(this.scene, garnish, point.x, point.y, 1.2).setDepth(6));
      this.grips.set(pointer, { kind: garnish, view, press });
      return;
    }
    const ticket = isOnPizza(point) ? (this.round.board.current?.ticket ?? null) : null;
    this.grips.set(pointer, { kind: 'swipe', swipe: new Swipe(point, PIZZA), ticket, press });
    this.trails.start(pointer, point);
  }

  move(pointer: number, point: Point): void {
    this.seasoner.move(pointer, point, performance.now());
    const grip = this.grips.get(pointer);
    if (!grip) return;
    grip.press.move(point);
    if (grip.kind !== 'swipe') {
      grip.view.setPosition(point.x, point.y);
      return;
    }
    this.trails.move(pointer, point);
    if (!grip.press.isTap && this.wheel.visible) this.rollTo(point);
    const chord = grip.swipe.move(point);
    if (chord) this.cutAlong(chord);
  }

  /** Ohne Punkt ist das Loslassen verloren gegangen, dann passiert nichts. */
  release(pointer: number, point: Point | null): void {
    this.seasoner.release(pointer, point, performance.now());
    const held = this.grips.get(pointer);
    if (!held) return;
    if (point) this.move(pointer, point);
    this.grips.delete(pointer);
    this.trails.release(pointer);
    const { press } = held;
    if (held.kind === 'swipe') {
      const { ticket, swipe } = held;
      const chord = swipe.end();
      if (point && press.isTap) {
        if (ticket && this.doubleTap.tap(ticket, press.time)) this.cutNext(ticket);
      } else if (point && chord) this.cutAlong(chord);
      this.marked = null;
      return;
    }
    const twice = point !== null && press.isTap && this.doubleTap.tap(held.kind, press.time);
    this.drop(held.kind, held.view, twice || (point !== null && isOnPizza(point, 20)));
  }

  releaseAll(): void {
    for (const pointer of [...this.grips.keys()]) this.release(pointer, null);
    this.seasoner.releaseAll();
  }

  /** Bringt die Pizza im Karton zum Tresen, egal was noch fehlt. */
  pack(): void {
    const { scene, pizza } = this;
    if (!this.round.pack()) return;
    // Was ein anderer Finger noch hält, war für diese Pizza gedacht und nicht für die nächste.
    this.releaseAll();
    this.seasoner.reset();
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
  }

  update(ms: number): void {
    const { current } = this.round.board;
    if (current) this.show(current);
    this.updateSlots(current);
    this.seasoner.update(ms);
    this.nothing.setVisible(!current);
    const image: ImageName = current ? 'pack' : 'pack-off';
    if (this.packButton.texture.key !== image) {
      this.packButton.setTexture(image);
      this.packLabel.setColor(current ? TEXT.dark : TEXT.muted);
    }
    this.updateMarks(current);
    this.trails.update();
  }

  private garnishAt({ x, y }: Point): Garnish | null {
    if (Math.abs(y - BOWL.y) > BOWL.height / 2 || x < 0) return null;
    return this.choice[Math.round((x - BOWL.x) / BOWL.step)] ?? null;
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

  private drop(kind: Sprig, view: GameObjects.Image, wanted: boolean): void {
    const result = wanted ? this.round.garnish(kind) : null;
    if (result === 'placed') {
      const { x, y } = view;
      view.destroy();
      this.scatter(kind, { x, y });
      return;
    }
    if (result === 'already') this.notice.show(t('finish.garnished'), NOTICE);
    this.scene.tweens.add({
      targets: view,
      x: BOWL.x + this.choice.indexOf(kind) * BOWL.step,
      y: BOWL.y - 12,
      duration: GLIDE_MS,
      onComplete: () => view.destroy(),
    });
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
    if (pizzas[1]) painter.want(recipeOf(pizzas[1]), 'ahead');
  }

  /** Bis der Spalt gemalt ist, liegt dort ein Strich: außen heller Teig, innen das Blech. */
  private addCut(picture: PizzaPicture, angle: number): void {
    const { scene } = this;
    const length = PIZZA.radius * 2 - 3;
    const cut = scene.add
      .container(0, 0, [
        scene.add.rectangle(0, 0, 5, length, 0xf0c07c, 0.75),
        scene.add.rectangle(0, 0, 2.6, length, 0x23262d),
      ])
      .setAngle(angle);
    picture.add([cut], ({ cuts = [] }) => cuts.includes(angle));
    scene.tweens.add({ targets: cut, scaleY: { from: 0.1, to: 1 }, duration: 110 });
  }

  /** Das Extra verteilt sich von dort, wo der Finger es losgelassen hat. */
  private scatter(kind: Sprig, from: Point): void {
    const { current } = this.round.board;
    if (!current) return;
    const pieces = spreadGarnishes(current.garnishes)[current.garnishes.indexOf(kind)]!;
    this.pizza?.picture.scatter(
      pieces.map((piece) => ({ ...piece, image: `piece-${kind}-${piece.shape}` })),
      from,
      ({ garnishes = [] }) => garnishes.includes(kind),
    );
  }

  /** Gelbe Striche, wo noch geschnitten werden muss. Am nächsten Schnitt liegt der Roller bereit. */
  private updateMarks(current: BakedPizza | null): void {
    const next = this.round.board.nextMark;
    const swiping = [...this.grips.values()].some(
      ({ kind, press }) => kind === 'swipe' && !press.isTap,
    );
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
