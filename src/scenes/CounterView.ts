import type { GameObjects, Scene } from 'phaser';
import type { Customer } from '../core/customers';
import type { Point } from '../core/flight';
import type { Mistake } from '../core/order';
import type { ReadyPizza, Round } from '../core/round';
import { addImage, type ImageName } from '../images';
import { WIDTH } from '../screen';
import { dollars, t } from '../texts';
import { Figure, type Spot } from './Figure';
import { addNumber, addText, Button, onLayer, TEXT } from './look';

/** Plätze in der Schlange, der vorderste zuerst. */
const QUEUE: readonly Spot[] = [
  { x: 76, size: 0.8 },
  { x: 160, size: 0.52 },
  { x: 215, size: 0.42 },
  { x: 254, size: 0.36 },
];
/** Hier steht, wer abholt, und davor sein Karton auf dem Tresen. */
const PICKUP: Spot = { x: 316, size: 0.8 };
const CARTON_Y = 362;
/** So weit gehen Kunden, bis sie nicht mehr zu sehen sind. */
const AWAY = { left: -70, right: WIDTH + 70 };

const CARD_Y = 394;
const BUTTON_Y = 519;
/** Linker Rand der beiden Felder und Mitte ihrer Knöpfe. */
const LEFT = { x: 6, center: 99 };
const RIGHT = { x: 201, center: 294 };
const LINE_HEIGHT = 16.5;

interface Pickup {
  pizza: ReadyPizza;
  figure: Figure;
  carton: GameObjects.Container;
}

/** Der Tresen: Kunden auf der Straße, links annehmen, rechts abkassieren. */
export class CounterView {
  readonly layer: GameObjects.Layer;
  /** Inhalt der beiden Felder für Browser-Tests. */
  offer = '';
  bill = '';
  private shownBill = '';
  private readonly own: ReturnType<typeof onLayer>;
  private readonly figures = new Map<Customer, Figure>();
  private pickup: Pickup | null = null;
  private readonly orderCard: GameObjects.Container;
  private readonly billCard: GameObjects.Container;
  private readonly billPaper: GameObjects.Image;
  readonly accept: Button;
  private readonly collect: Button;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
  ) {
    this.layer = scene.add.layer();
    this.own = onLayer(this.layer);
    const { own } = this;
    own(addImage(scene, 'street', WIDTH / 2, 227));
    // Steht vor den Kunden und verdeckt ihre Beine.
    own(addImage(scene, 'counter', WIDTH / 2, 455.5).setDepth(20));
    const card = (name: ImageName, { x }: typeof LEFT, title: string) => {
      const paper = own(addImage(scene, name, x + 93, CARD_Y + 78).setDepth(21));
      own(addText(scene, x + 34, CARD_Y + 15, title, 17, TEXT.light, 0).setDepth(22));
      return paper;
    };
    card('card-order', LEFT, t('counter.order'));
    this.billPaper = card('card-empty', RIGHT, t('counter.pickup'));
    this.orderCard = own(scene.add.container(0, 0).setDepth(22));
    this.billCard = own(scene.add.container(0, 0).setDepth(22));
    this.accept = new Button(scene, LEFT.center, BUTTON_Y, 176);
    this.collect = new Button(scene, RIGHT.center, BUTTON_Y, 176);
    own(this.accept.root.setDepth(23));
    own(this.collect.root.setDepth(23));
  }

  /** Was ein Tipp an dieser Stelle bewirkt. */
  tapAt({ x, y }: Point): (() => void) | null {
    if (this.accept.contains(x, y)) return () => this.round.accept();
    if (this.collect.contains(x, y)) return () => this.round.collect();
    return null;
  }

  update(): void {
    this.updateQueue();
    this.updatePickup();
    this.updateOrder();
    this.updateBill();
  }

  private updateQueue(): void {
    const { waiting } = this.round.queue;
    for (const [customer, figure] of this.figures) {
      if (waiting.includes(customer)) continue;
      this.figures.delete(customer);
      figure.leave(AWAY.left);
    }
    waiting.forEach((customer, place) => {
      const spot = QUEUE[place]!;
      let figure = this.figures.get(customer);
      if (!figure) {
        figure = new Figure(this.scene, customer, spot);
        this.own(figure.root);
        this.figures.set(customer, figure);
      }
      figure.root.setDepth(QUEUE.length - place);
      figure.walkTo(spot);
      figure.update();
    });
  }

  private updatePickup(): void {
    const { scene, own } = this;
    const next = this.round.ready[0] ?? null;
    if (this.pickup?.pizza !== next) {
      if (this.pickup) {
        const { figure, carton } = this.pickup;
        figure.leave(AWAY.right);
        scene.tweens.add({
          targets: carton,
          x: AWAY.right,
          duration: 400,
          ease: 'Quad.easeIn',
          onComplete: () => carton.destroy(),
        });
      }
      this.pickup = null;
      if (next) {
        const { ticket } = next;
        const figure = new Figure(scene, ticket.customer, PICKUP);
        own(figure.root.setDepth(10));
        const carton = scene.add.container(PICKUP.x, CARTON_Y, [
          addImage(scene, 'carton', 0, 0),
          ...addNumber(scene, ticket, 34, -22, 28),
        ]);
        own(carton.setDepth(24));
        scene.tweens.add({ targets: carton, scale: { from: 0.6, to: 1 }, duration: 180 });
        this.pickup = { pizza: next, figure, carton };
      }
    }
    this.pickup?.figure.update();
  }

  /** Links: was der vorderste Kunde möchte. */
  private updateOrder(): void {
    const { scene, orderCard, accept, round } = this;
    const customer = round.queue.waiting[0];
    if (!customer) accept.hide();
    else if (round.rail.full) accept.show('off', t('counter.full'));
    else accept.show('yellow', t('counter.accept'));

    const { order } = customer ?? {};
    const kinds = order?.items.map(({ kind, count }) => `${kind}:${count}`).join(',');
    const offer = customer ? `${customer.id} ${kinds} ${order!.stage}` : 'nobody';
    if (offer === this.offer) return;
    this.offer = offer;
    orderCard.removeAll(true);
    if (!order) {
      orderCard.add(addText(scene, LEFT.center, 484, t('counter.nobody'), 16, TEXT.muted));
      return;
    }
    orderCard.add([
      ...order.items.flatMap(({ kind, count }, i) => {
        const x = LEFT.x + 61 + (i - (order.items.length - 1) / 2) * 40;
        return [
          addImage(scene, kind, x, 449, 0.5),
          addText(scene, x, 479, `×${count}`, 17, TEXT.dark),
        ];
      }),
      scene.add.rectangle(LEFT.x + 121, 459, 1.5, 52, 0xc9ced3),
      addImage(scene, `wish-${order.stage}`, LEFT.x + 153, 447, 0.62),
      addText(scene, LEFT.x + 153, 479, t(`stage.${order.stage}`), 13, TEXT.dark),
    ]);
  }

  /** Rechts: die Rechnung für die Pizza, die am längsten bereitsteht. */
  private updateBill(): void {
    const { scene, billCard, collect, round } = this;
    const pizza = round.ready[0];
    const { tip, total } = pizza ? round.billOf(pizza) : { tip: 0, total: 0 };
    const bill = pizza ? `${pizza.ticket.number} ${tip} ${total}` : 'nothing';
    if (bill === this.shownBill) return;
    this.shownBill = bill;
    billCard.removeAll(true);
    this.billPaper.setTexture((pizza ? 'card-pickup' : 'card-empty') satisfies ImageName);
    if (!pizza) {
      this.bill = bill;
      collect.hide();
      billCard.add(addText(scene, RIGHT.center, 484, t('counter.nothing'), 16, TEXT.muted));
      return;
    }
    collect.show('green', `${dollars(total)} ${t('counter.collect')}`);
    const { ticket, stage, review } = pizza;
    const { mistakes, stageHit } = review;
    const baking = stageHit
      ? t('bill.right')
      : `${t(`stage.${stage}`)} ${t('bill.insteadOf')} ${t(`stage.${ticket.customer.order.stage}`)}`;
    const tipText = dollars(tip, tip > 0);
    this.bill = [
      ticket.number,
      mistakes.map(({ type, kind, count }) => `${count} ${kind} ${t(`bill.${type}`)}`).join(', ') ||
        t('bill.right'),
      baking,
      tipText,
      collect.text,
    ]
      .join(' | ')
      .replaceAll('\u00a0', ' ');

    // Bei vielen Fehlern braucht der Belag zwei Zeilen, dann rückt alles darunter nach.
    const rows = Math.max(1, Math.ceil(mistakes.length / 2));
    const top = 432 + (rows > 1 ? 0 : 5);
    const line = (row: number, label: string, value: string, color: string) => {
      const y = top + row * LINE_HEIGHT;
      const left = addText(scene, RIGHT.x + 10, y, label, 13.5, TEXT.muted, 0);
      const right = addText(scene, RIGHT.x + 176, y, value, 13.5, color, 1);
      // Lange Angaben wie „Kross statt Klassisch“ sollen nicht an die Beschriftung stoßen.
      right.setScale(Math.min(1, (166 - left.width - 8) / Math.max(1, right.width)));
      return [left, right];
    };
    const judge = (good: boolean) => (good ? TEXT.good : TEXT.bad);
    billCard.add([
      ...addNumber(scene, ticket, RIGHT.x + 171, CARD_Y + 15, 25),
      ...line(0, t('bill.toppings'), mistakes.length ? '' : t('bill.right'), TEXT.good),
      ...this.mistakes(mistakes, top),
      ...line(rows, t('bill.baking'), baking, judge(stageHit)),
      ...line(rows + 1, t('bill.tip'), tipText, tip ? TEXT.good : TEXT.muted),
    ]);
  }

  /** Etwa „1 (Bild) fehlt“, höchstens zwei nebeneinander, am rechten Rand ausgerichtet. */
  private mistakes(mistakes: readonly Mistake[], top: number): GameObjects.GameObject[] {
    const { scene } = this;
    const parts: GameObjects.GameObject[] = [];
    for (let row = 0; row * 2 < mistakes.length; row++) {
      const y = top + row * LINE_HEIGHT;
      let right = RIGHT.x + 176;
      for (const { type, kind, count } of mistakes.slice(row * 2, row * 2 + 2).reverse()) {
        const word = addText(scene, right, y, t(`bill.${type}`), 12, TEXT.bad, 1);
        const x = right - word.displayWidth - 8;
        const number = addText(scene, x - 9, y, String(count), 13, TEXT.bad, 1);
        parts.push(word, addImage(scene, kind, x, y, 0.2), number);
        right = x - 9 - number.displayWidth - 6;
      }
    }
    return parts;
  }
}
