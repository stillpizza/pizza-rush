import type { GameObjects, Scene } from 'phaser';
import { waitedTooLong, type Customer } from '../core/customers';
import type { Point } from '../core/flight';
import type { Garnish, Ingredient } from '../core/ingredients';
import { garnishEntries, type Mistake } from '../core/order';
import type { ReadyPizza, Round } from '../core/round';
import type { Ticket } from '../core/tickets';
import { addImage, type ImageName } from '../images';
import { WIDTH } from '../screen';
import { dollars, t } from '../texts';
import { Figure, type Spot } from './Figure';
import { addKind, addNumber, addText, Button, kindsIn, onLayer, TEXT } from './look';

/** Links steht, wer bestellen will, der vorderste zuerst. */
const QUEUE: readonly Spot[] = [
  { x: 50, size: 0.72 },
  { x: 104, size: 0.42 },
  { x: 136, size: 0.34 },
  { x: 160, size: 0.28 },
];
/** Rechts wartet, wer schon bestellt hat. Vor dem vordersten steht sein Karton auf dem Tresen. */
const EXPECTING = QUEUE.map(({ x, size }): Spot => ({ x: WIDTH - x, size }));
const CARTON = { x: WIDTH - 50, y: 362 };
/** So weit gehen Kunden, bis sie nicht mehr zu sehen sind. */
const AWAY = WIDTH + 70;

const CARD_Y = 394;
const BUTTON_Y = 519;
/** Linker Rand der beiden Felder und Mitte ihrer Knöpfe. */
const LEFT = { x: 6, center: 99 };
const RIGHT = { x: 201, center: 294 };
type Kind = Ingredient | Garnish;

/** Platz der Rechnung zwischen Kopf und Knopf. Mehr Zeilen rücken enger zusammen. */
const LINES = { top: 422.5, bottom: 494.5, height: 15.5, size: 13.5 };

/** Der Tresen: Kunden auf der Straße, links annehmen, rechts abkassieren. */
export class CounterView {
  readonly layer: GameObjects.Layer;
  /** Inhalt der beiden Felder für Browser-Tests. */
  offer = '';
  bill = '';
  private shownBill = '';
  private readonly own: ReturnType<typeof onLayer>;
  private readonly figures = new Map<Customer, Figure>();
  /** Der Karton auf dem Tresen. */
  private carton: { pizza: ReadyPizza; root: GameObjects.Container } | null = null;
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

  /** Wer wo steht, für Browser-Tests: etwa „3@50 0#1@343“, also Aussehen, Nummer und Ort. */
  get people(): string {
    const { queue, expecting } = this.round;
    const describe = (customer: Customer, number = '') =>
      `${customer.look}${number}@${Math.round(this.figures.get(customer)?.root.x ?? -1)}`;
    return [
      ...queue.waiting.map((customer) => describe(customer)),
      ...expecting.map(({ customer, number }) => describe(customer, `#${number}`)),
    ].join(' ');
  }

  /** Welche Zutaten auf der Bestellung und der Rechnung zu sehen sind, für Browser-Tests. */
  get kinds(): string {
    return [this.orderCard, this.billCard].map(kindsIn).join(' ').trim();
  }

  update(): void {
    this.updatePeople();
    this.updateCarton();
    this.updateOrder();
    this.updateBill();
  }

  /** Jeder Kunde behält seine Figur, vom Anstellen bis zum Bezahlen. */
  private updatePeople(): void {
    const { queue, expecting } = this.round;
    const here = new Set<Customer>();
    const place = (customer: Customer, spot: Spot, depth: number, ticket?: Ticket) => {
      here.add(customer);
      let figure = this.figures.get(customer);
      if (!figure) {
        figure = new Figure(this.scene, customer, spot);
        this.own(figure.root);
        this.figures.set(customer, figure);
      }
      if (ticket) figure.wear(ticket);
      figure.root.setDepth(depth);
      figure.walkTo(spot);
      figure.update();
    };
    queue.waiting.forEach((customer, i) => place(customer, QUEUE[i]!, QUEUE.length - i));
    // Wer nach rechts geht, geht vor denen vorbei, die links noch warten.
    expecting.forEach((ticket, i) =>
      place(ticket.customer, EXPECTING[i]!, 10 + QUEUE.length - i, ticket),
    );
    for (const [customer, figure] of this.figures) {
      if (here.has(customer)) continue;
      this.figures.delete(customer);
      figure.leave(AWAY);
    }
  }

  private updateCarton(): void {
    const { scene } = this;
    const next = this.round.ready[0] ?? null;
    if ((this.carton?.pizza ?? null) === next) return;
    const root = this.carton?.root;
    if (root) {
      scene.tweens.add({
        targets: root,
        x: AWAY,
        duration: 400,
        ease: 'Quad.easeIn',
        onComplete: () => root.destroy(),
      });
    }
    this.carton = null;
    if (!next) return;
    // Die Nummer trägt der Kunde dahinter.
    const carton = scene.add.container(CARTON.x, CARTON.y, [addImage(scene, 'carton', 0, 0)]);
    this.own(carton.setDepth(24));
    scene.tweens.add({ targets: carton, scale: { from: 0.6, to: 1 }, duration: 180 });
    this.carton = { pizza: next, root: carton };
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
    const offer = customer
      ? `${customer.id} ${kinds} ${order!.stage} ${order!.pieces} ${order!.garnishes.join('+') || '-'}`
      : 'nobody';
    if (offer === this.offer) return;
    this.offer = offer;
    orderCard.removeAll(true);
    if (!order) {
      orderCard.add(addText(scene, LEFT.center, 484, t('counter.nobody'), 16, TEXT.muted));
      return;
    }
    orderCard.add([
      ...order.items.flatMap(({ kind, count }, i) => {
        const x = LEFT.center + (i - (order.items.length - 1) / 2) * 58;
        return [
          addKind(scene, kind, { x: x - 13, y: 447, size: 32 }),
          addText(scene, x + 4, 448, `×${count}`, 16, TEXT.dark, 0),
        ];
      }),
      scene.add.rectangle(LEFT.center, 466, 166, 1.5, 0xc9ced3),
      addImage(scene, `wish-${order.stage}`, LEFT.x + 22, 481, 0.42),
      addText(scene, LEFT.x + 37, 481, t(`stage.${order.stage}`), 13.5, TEXT.dark, 0),
      addImage(scene, 'wheel', LEFT.x + 107, 481, 0.36),
      addText(scene, LEFT.x + 119, 481, String(order.pieces), 16, TEXT.dark, 0),
      ...order.garnishes.map((kind, i, { length }) =>
        addKind(scene, kind, { x: LEFT.x + 167 - (length - 1 - i) * 22, y: 480, size: 22 }),
      ),
    ]);
  }

  /** Rechts: die Rechnung für die Pizza, die am längsten bereitsteht. */
  private updateBill(): void {
    const { scene, billCard, collect, round } = this;
    const pizza = round.ready[0];
    const { tip, total } = pizza ? round.billOf(pizza) : { tip: 0, total: 0 };
    const late = !!pizza && waitedTooLong(pizza.ticket.customer);
    const bill = pizza ? `${pizza.ticket.number} ${tip} ${total} ${late}` : 'nothing';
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
    const { ticket, review } = pizza;
    const { order } = ticket.customer;
    const { stage, pieces, garnishes } = pizza.pizza;
    const { mistakes, garnishMistakes, stageHit, piecesHit } = review;
    const right = t('bill.right');
    const baking = stageHit
      ? right
      : `${t(`stage.${stage}`)} ${t('bill.insteadOf')} ${t(`stage.${order.stage}`)}`;
    const uncut = pieces === 1 ? t('bill.uncut') : '';
    const cut = piecesHit
      ? right
      : uncut || `${pieces} ${t('bill.insteadOf')} ${order.pieces} ${t('pieces')}`;
    const garnished = garnishEntries(order, garnishes).length > 0;
    const tipText = dollars(tip, tip > 0);
    const list = (all: readonly Mistake<Kind>[]) =>
      all.map(({ type, kind, count }) => `${count} ${kind} ${t(`bill.${type}`)}`).join(', ');
    this.bill = [
      ticket.number,
      list(mistakes) || right,
      baking,
      cut,
      ...(garnished ? [list(garnishMistakes) || right] : []),
      ...(late ? [t('bill.late')] : []),
      tipText,
      collect.text,
    ]
      .join(' | ')
      .replaceAll('\u00a0', ' ');

    // Bei vielen Fehlern braucht der Belag zwei Zeilen.
    const toppingRows = Math.max(1, Math.ceil(mistakes.length / 2));
    const rows = toppingRows + 3 + (garnished ? 1 : 0) + (late ? 1 : 0);
    const space = LINES.bottom - LINES.top;
    const height = Math.min(LINES.height, space / rows);
    const size = Math.min(LINES.size, height * 0.98);
    const first = LINES.top + (space - (rows - 1) * height) / 2;
    let row = 0;
    const add = (label: string, value: GameObjects.Text | GameObjects.Container, width: number) => {
      const y = first + row++ * height;
      const left = addText(scene, RIGHT.x + 10, y, label, size, TEXT.muted, 0);
      // Lange Angaben wie „Kross statt Klassisch“ sollen nicht an die Beschriftung stoßen.
      const scale = Math.min(1, (166 - left.width - 8) / Math.max(1, width));
      billCard.add([left, value.setPosition(RIGHT.x + 176, y).setScale(scale)]);
    };
    const line = (label: string, value: string, color: string) => {
      const text = addText(scene, 0, 0, value, size, color, 1);
      add(label, text, text.width);
    };
    const wrong = (label: string, some: readonly Mistake<Kind>[], counted: boolean) => {
      const { parts, width } = this.mistakes(some, size, counted);
      add(label, scene.add.container(0, 0, parts), width);
    };
    const judge = (good: boolean) => (good ? TEXT.good : TEXT.bad);
    billCard.add(addNumber(scene, ticket, RIGHT.x + 171, CARD_Y + 15, 25));
    if (mistakes.length === 0) line(t('bill.toppings'), right, TEXT.good);
    for (let i = 0; i < mistakes.length; i += 2) {
      wrong(i ? '' : t('bill.toppings'), mistakes.slice(i, i + 2), true);
    }
    line(t('bill.baking'), baking, judge(stageHit));
    line(t('bill.cut'), cut, judge(piecesHit));
    if (garnishMistakes.length) wrong(t('bill.garnish'), garnishMistakes, false);
    else if (garnished) line(t('bill.garnish'), right, TEXT.good);
    if (late) line(t('bill.wait'), t('bill.late'), TEXT.bad);
    // Auch ohne Trinkgeld: Der Spieler soll sehen, was ihm entgangen ist.
    line(t('bill.tip'), tipText, judge(tip > 0));
  }

  /** Etwa „1 (Bild) fehlt“ nebeneinander. Rechts endet die Reihe bei 0. */
  private mistakes(mistakes: readonly Mistake<Kind>[], size: number, counted: boolean) {
    const { scene } = this;
    const parts: GameObjects.GameObject[] = [];
    let right = 0;
    for (const { type, kind, count } of [...mistakes].reverse()) {
      const word = addText(scene, right, 0, t(`bill.${type}`), size * 0.9, TEXT.bad, 1);
      const image = addKind(scene, kind, {
        x: right - word.width - size * 0.6,
        y: 0,
        size: size * 1.05,
      });
      parts.push(word, image);
      right += -word.width - size * 1.2;
      if (counted) {
        const number = addText(scene, right, 0, String(count), size, TEXT.bad, 1);
        parts.push(number);
        right -= number.width;
      }
      right -= 6;
    }
    return { parts, width: -right - 6 };
  }
}
