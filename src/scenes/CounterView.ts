import type { GameObjects, Scene } from 'phaser';
import { LOOKS, PATIENCE_MS, waitedTooLong, type Customer } from '../core/customers';
import type { Point } from '../core/flight';
import { isCold, type ReadyPizza, Round } from '../core/round';
import type { Ticket } from '../core/tickets';
import { addImage, type ImageName } from '../images';
import { WIDTH } from '../screen';
import { dollars, t } from '../texts';
import { Figure, type Spot } from './Figure';
import { MoneyView } from './MoneyView';
import { STREET, StreetLife } from './StreetLife';
import {
  addKind,
  addNumber,
  addText,
  Button,
  kindsIn,
  LINE,
  onLayer,
  TEXT,
  type Own,
} from './look';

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
/** Wer die volle Schlange sieht, kommt hinten bis in die Lücke, schaut kurz und geht weiter. */
const PASSING = {
  from: -40,
  to: { x: WIDTH / 2, size: 0.28 },
  arriveMs: 900,
  lookMs: 900,
  leaveMs: 1100,
};
/** So weit gehen Kunden, bis sie nicht mehr zu sehen sind. */
const AWAY = WIDTH + 70;

const CARD_Y = 394;
const BUTTON_Y = 519;
/** Linker Rand der beiden Felder und Mitte ihrer Knöpfe. */
const LEFT = { x: 6, center: 99 };
const RIGHT = { x: 201, center: 294 };

/** Platz der Rechnung zwischen Kopf und Knopf. Fünf Zeilen rücken enger zusammen als vier. */
const LINES = { center: 458.5, space: 72, height: 17 };

/**
 * So lange zählt ein weiterer Tipp auf denselben Knopf nicht. Kürzer als ein Doppeltipp sonst: Wer
 * zügig mehrere Kunden bedient, soll nicht vergeblich tippen.
 */
const REPEAT_LOCK_MS = 200;

/** Der Tresen: Kunden auf der Straße, links annehmen, rechts abkassieren. */
export class CounterView {
  readonly layer: GameObjects.Layer;
  /** Inhalt der beiden Felder für Browser-Tests. */
  offer = '';
  bill = '';
  private shownBill = '';
  private readonly own: Own;
  private readonly street: StreetLife;
  private readonly figures = new Map<Customer, Figure>();
  /** So viele verpasste Kunden sind schon vorbeigegangen. */
  private passed = 0;
  /** Der Karton auf dem Tresen. */
  private carton: { pizza: ReadyPizza; root: GameObjects.Container } | null = null;
  private readonly orderCard: GameObjects.Container;
  private readonly billCard: GameObjects.Container;
  private readonly billPaper: GameObjects.Image;
  readonly money: MoneyView;
  readonly accept: Button;
  readonly collect: Button;
  /** Wann der letzte Tipp auf diesen Knopf gewirkt hat. */
  private readonly usedAt = { accept: -Infinity, collect: -Infinity };

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
  ) {
    this.layer = scene.add.layer();
    this.own = onLayer(this.layer);
    const { own } = this;
    this.street = new StreetLife(scene, STREET, own);
    // Steht vor den Kunden und verdeckt ihre Beine.
    own(addImage(scene, 'counter', WIDTH / 2, 455.5).setDepth(20));
    const card = (name: ImageName, { x }: typeof LEFT, title: string) => {
      const paper = own(addImage(scene, name, x + 93, CARD_Y + 78).setDepth(21));
      own(addText(scene, x + 34, CARD_Y + 15, title, 'strong', TEXT.light, 0).setDepth(22));
      return paper;
    };
    card('card-order', LEFT, t('counter.order'));
    this.billPaper = card('card-empty', RIGHT, t('counter.pickup'));
    this.orderCard = own(scene.add.container(0, 0).setDepth(22));
    this.billCard = own(scene.add.container(0, 0).setDepth(22));
    this.money = new MoneyView(scene, round, own);
    this.accept = new Button(scene, LEFT.center, BUTTON_Y, 176);
    this.collect = new Button(scene, RIGHT.center, BUTTON_Y, 176);
    own(this.accept.root.setDepth(23));
    own(this.collect.root.setDepth(23));
  }

  /** Was ein Tipp an dieser Stelle bewirkt. */
  tapAt({ x, y }: Point, time: number): (() => void) | null {
    if (this.accept.contains(x, y)) return () => this.use('accept', time);
    if (this.collect.contains(x, y)) return () => this.use('collect', time);
    return null;
  }

  /** Ein Doppeltipp soll nicht auch den nächsten Kunden treffen, der sofort nachrückt. */
  private use(button: 'accept' | 'collect', time: number): void {
    if (time - this.usedAt[button] <= REPEAT_LOCK_MS) return;
    this.usedAt[button] = time;
    this.round[button]();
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

  /** Welche Zutaten auf der Bestellung zu sehen sind, für Browser-Tests. */
  get kinds(): string {
    return kindsIn(this.orderCard);
  }

  update(ms: number): void {
    if (this.layer.visible) this.street.update(ms);
    this.updatePeople();
    this.updateCarton();
    this.money.update();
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
    if (queue.missed > this.passed) {
      this.passed = queue.missed;
      if (this.layer.visible) this.passBy([...here].map(({ look }) => look));
    }
    for (const [customer, figure] of this.figures) {
      if (here.has(customer)) continue;
      this.figures.delete(customer);
      figure.leave(AWAY);
    }
  }

  /** @param taken wie alle aussehen, die schon am Tresen stehen */
  private passBy(taken: readonly number[]): void {
    const { scene } = this;
    const { from, to, arriveMs, lookMs, leaveMs } = PASSING;
    const look = Array.from({ length: LOOKS }, (_, index) => index).find(
      (i) => !taken.includes(i),
    )!;
    const { root } = new Figure(
      scene,
      { look, guest: null, waitedMs: PATIENCE_MS },
      { ...to, x: from },
    );
    // Hinter allen, die in der Schlange stehen.
    this.own(root.setDepth(0.5));
    scene.tweens.chain({
      targets: root,
      tweens: [
        { x: to.x, duration: arriveMs, ease: 'Quad.easeOut' },
        { x: AWAY, duration: leaveMs, delay: lookMs, ease: 'Quad.easeIn' },
      ],
      onComplete: () => root.destroy(),
    });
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
      ? `${customer.id} ${kinds} ${order!.stage ?? '-'} ${order!.pieces} ${order!.garnishes.join('+') || '-'}`
      : 'nobody';
    if (offer === this.offer) return;
    this.offer = offer;
    orderCard.removeAll(true);
    if (!order) {
      orderCard.add(addText(scene, LEFT.center, 484, t('counter.nobody'), 'normal', TEXT.muted));
      return;
    }
    orderCard.add([
      ...order.items.flatMap(({ kind, count }, i) => {
        const x = LEFT.center + (i - (order.items.length - 1) / 2) * 58;
        return [
          addKind(scene, kind, { x: x - 14, y: 447, size: 29 }),
          addText(scene, x + 5, 448, `×${count}`, 'normal', TEXT.dark, 0),
        ];
      }),
      scene.add.rectangle(LEFT.center, 466, 166, 1.5, LINE),
      ...(order.stage
        ? [
            addImage(scene, `wish-${order.stage}`, LEFT.x + 20, 481, 0.4),
            addText(scene, LEFT.x + 36, 481, t(`stage.${order.stage}`), 'small', TEXT.dark, 0),
            addImage(scene, 'wheel', LEFT.x + 109, 481, 0.36),
            addText(scene, LEFT.x + 122, 481, String(order.pieces), 'normal', TEXT.dark, 0),
          ]
        : [
            // Ohne Backstufe ist links Platz für das ganze Wort.
            addImage(scene, 'wheel', LEFT.x + 22, 481, 0.36),
            addText(
              scene,
              LEFT.x + 37,
              481,
              `${order.pieces} ${t('pieces')}`,
              'small',
              TEXT.dark,
              0,
            ),
          ]),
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
    const bill = pizza
      ? `${pizza.ticket.number} ${tip} ${total} ${late} ${isCold(pizza)}`
      : 'nothing';
    if (bill === this.shownBill) return;
    this.shownBill = bill;
    billCard.removeAll(true);
    this.billPaper.setTexture((pizza ? 'card-pickup' : 'card-empty') satisfies ImageName);
    if (!pizza) {
      this.bill = bill;
      collect.hide();
      billCard.add(addText(scene, RIGHT.center, 484, t('counter.nothing'), 'normal', TEXT.muted));
      return;
    }
    collect.show('green', `${dollars(total)} ${t('counter.collect')}`);
    const { ticket, review } = pizza;
    const { mistakes, garnishMistakes, stageHit, piecesHit } = review;
    // Nur ob es passt. Einzelne Fehler aufzuzählen, macht die Rechnung unübersichtlich.
    const judged = (label: string, good: boolean) => ({
      label,
      value: t(good ? 'bill.right' : 'bill.wrong'),
      good,
    });
    const lines = [
      judged(t('bill.toppings'), mistakes.length + garnishMistakes.length === 0),
      judged(t('bill.baking'), stageHit),
      judged(t('bill.cut'), piecesHit),
      ...(late ? [{ label: t('bill.wait'), value: t('bill.late'), good: false }] : []),
      ...(isCold(pizza) ? [{ label: 'Wärme', value: 'kalt', good: false }] : []),
      // Auch ohne Trinkgeld: Der Spieler soll sehen, was ihm entgangen ist.
      { label: t('bill.tip'), value: dollars(tip, tip > 0), good: tip > 0 },
    ];
    this.bill = [ticket.number, ...lines.map(({ value }) => value), collect.text]
      .join(' | ')
      .replaceAll('\u00a0', ' ');

    billCard.add(addNumber(scene, ticket, RIGHT.x + 171, CARD_Y + 15, 25));
    const height = Math.min(LINES.height, LINES.space / lines.length);
    lines.forEach(({ label, value, good }, row) => {
      const y = LINES.center + (row - (lines.length - 1) / 2) * height;
      billCard.add([
        addText(scene, RIGHT.x + 10, y, label, 'small', TEXT.muted, 0),
        addText(scene, RIGHT.x + 176, y, value, 'small', good ? TEXT.good : TEXT.bad, 1),
      ]);
    });
  }
}
