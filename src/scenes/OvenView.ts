import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../core/flight';
import {
  goodStages,
  signalOf,
  STAGE_MS,
  STAGES,
  stageOf,
  timeLeft,
  type BakingPizza,
  type Signal,
} from '../core/oven';
import type { Round, TakeOutResult } from '../core/round';
import { addImage, type ImageName } from '../images';
import { PIXELS, WIDTH } from '../screen';
import { t } from '../texts';
import { addNumber, GREEN, onLayer, ORANGE, pulseAt, RED, TEXT } from './look';
import { Notice } from './Notice';
import { dropPizza, sendPizza, sizeOf } from './pizza';
import { painter, PizzaPicture, SAUCED } from './PizzaPicture';
import { navX } from './StationNav';

/** Plätze im Ofen. Der erste liegt vorne und ist deshalb größer. */
const SLOTS = [
  { x: 168, y: 434, angle: { width: 164, squash: 0.52, edge: 7 } },
  { x: 110, y: 310, angle: { width: 138, squash: 0.5, edge: 6 } },
  { x: 274, y: 310, angle: { width: 138, squash: 0.5, edge: 6 } },
] as const;
/** So lange geht eine Backstufe in die nächste über. */
const FADE_MS = 400;
const GAUGE_RADIUS = 32;
const ARC_RADIUS = 24.6;
const FLAME_Y = 182;
/** Rauchwolken je Pizza, wie lange eine aufsteigt und wie hoch. */
const SMOKE = { puffs: 7, riseMs: 2100, height: 112 };

/** Ausschlag des Tachos in Grad, 0 ist oben. */
const angleOf = (progress: number) => -126 + (252 / STAGES.length) * progress;
/** Phaser misst Bögen im Bogenmaß von rechts aus. */
const radians = (progress: number) => ((angleOf(progress) - 90) * Math.PI) / 180;

const gaugeOf = ({ ticket }: BakingPizza, lit = false): ImageName =>
  `gauge-${ticket.customer.order.stage ?? 'any'}${lit ? '-lit' : ''}`;

interface BakingView {
  root: GameObjects.Container;
  picture: PizzaPicture;
  glow: GameObjects.Image;
  /** Roter Schein um den Tacho. */
  halo: GameObjects.Image;
  smoke: GameObjects.Image[];
  gauge: GameObjects.Image;
  arc: GameObjects.Graphics;
  needle: GameObjects.Image;
  /** Mitte des Tachos im Bild. */
  center: Point;
  signal: Signal | null;
  progress: number;
}

/** Der Ofen: drei Plätze, an jeder Pizza ein Tacho. Ein Tipp holt sie heraus. */
export class OvenView {
  readonly layer: GameObjects.Layer;
  readonly notice: Notice;
  private readonly own: ReturnType<typeof onLayer>;
  private readonly views = new Map<BakingPizza, BakingView>();
  private readonly fire: GameObjects.Image;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
  ) {
    this.layer = scene.add.layer();
    this.own = onLayer(this.layer);
    this.notice = new Notice(scene, this.own);
    this.own(addImage(scene, 'oven', WIDTH / 2, 315.5));
    this.fire = this.own(addImage(scene, 'fire', WIDTH / 2, FLAME_Y + 52).setOrigin(0.5, 1));
  }

  /** Was gerade gemalt zu sehen ist, für Browser-Tests. */
  get look(): string {
    return [...this.views].map(([{ slot }, { picture }]) => `${slot}:${picture.key}`).join(' ');
  }

  /** Was ein Tipp an dieser Stelle bewirkt. */
  tapAt(point: Point): (() => void) | null {
    const { pizzas } = this.round.oven;
    // Ein Tacho kann über der Pizza dahinter liegen, deshalb zählt er zuerst.
    const pizza =
      pizzas.find((candidate) => {
        const { x, y } = this.views.get(candidate)?.center ?? { x: -100, y: 0 };
        return Math.hypot(point.x - x, point.y - y) <= GAUGE_RADIUS + 4;
      }) ??
      pizzas.find(({ slot }) => {
        const { x, y, angle } = SLOTS[slot]!;
        const { width, height } = sizeOf(angle);
        const reach = { x: width / 2 + 8, y: height / 2 + 8 };
        return Math.hypot((point.x - x) / reach.x, (point.y - y) / reach.y) <= 1;
      });
    return pizza ? () => this.takeOut(pizza) : null;
  }

  update(): void {
    const { pizzas } = this.round.oven;
    this.fire.scaleY = (1 + 0.035 * Math.sin(this.scene.time.now / 110)) / PIXELS;
    for (const pizza of pizzas) {
      let view = this.views.get(pizza);
      if (!view) {
        view = this.create(pizza);
        this.views.set(pizza, view);
      }
      this.updatePicture(pizza, view);
      this.updateSignal(pizza, view);
      this.updateGauge(pizza, view);
    }
  }

  private updatePicture(pizza: BakingPizza, { picture }: BakingView): void {
    const { toppings } = pizza;
    const stage = stageOf(pizza);
    const waiting = this.round.station === 'oven' || picture.empty;
    picture.show({ ...SAUCED, stage, toppings }, waiting ? 'now' : 'ahead', FADE_MS);
    // Wer sofort in den Ofen schaut, sieht bis dahin den Boden mit Sauce.
    if (picture.empty) picture.show(SAUCED, 'now', FADE_MS);
    const next = STAGES[STAGES.indexOf(stage) + 1];
    if (next) painter.want({ ...SAUCED, stage: next, toppings }, 'ahead');
  }

  private updateSignal(pizza: BakingPizza, view: BakingView): void {
    const signal = signalOf(pizza);
    const late = signal === 'late';
    if (view.signal !== signal) {
      view.signal = signal;
      view.glow.setVisible(signal !== null).setTexture(late ? 'glow-late' : 'glow');
      view.gauge.setTexture(gaugeOf(pizza, signal === 'go'));
      for (const part of [view.halo, ...view.smoke]) part.setVisible(late);
    }
    if (!late) return;
    const { now } = this.scene.time;
    const pulse = pulseAt(now);
    view.glow.setAlpha(0.65 + 0.35 * pulse);
    view.halo.setAlpha(0.6 + 0.4 * pulse).setScale((0.96 + 0.1 * pulse) / PIXELS);
    // Je näher das Verbrennen rückt, desto dichter und dicker wird der Rauch.
    const density = 1 - (0.6 * timeLeft(pizza)) / (2 * STAGE_MS);
    const { width } = SLOTS[pizza.slot]!.angle;
    view.smoke.forEach((puff, index) => {
      const part = index / SMOKE.puffs;
      const rise = (now / SMOKE.riseMs + part) % 1;
      const side = Math.sin(part * 40) * 0.26 * width;
      puff
        .setPosition(side + 8 * Math.sin(now / 420 + index), -8 - rise * SMOKE.height)
        .setScale(((0.6 + rise) * (0.6 + 0.7 * density)) / PIXELS)
        .setAlpha(Math.sin(rise * Math.PI) * density);
    });
  }

  private updateGauge(pizza: BakingPizza, view: BakingView): void {
    const progress = Math.min(STAGES.length, pizza.bakedMs / STAGE_MS);
    // Kleinere Schritte sieht man nicht, sie kosten aber Rechenzeit.
    if (Math.abs(progress - view.progress) < 0.02) return;
    view.progress = progress;
    const { first, last } = goodStages(pizza.ticket.customer.order);
    const color = progress < first ? ORANGE : progress < last + 1 ? GREEN : RED;
    view.arc.clear().lineStyle(7, color);
    // Was der Kunde möchte, bleibt frei, damit es immer zu sehen ist.
    for (const [from, to] of [
      [0, Math.min(progress, first)],
      [last + 1, progress],
    ] as const) {
      if (to <= from) continue;
      view.arc.beginPath().arc(0, 0, ARC_RADIUS, radians(from), radians(to)).strokePath();
    }
    const angle = radians(progress);
    view.needle.setPosition(Math.cos(angle) * ARC_RADIUS, Math.sin(angle) * ARC_RADIUS);
  }

  private create(pizza: BakingPizza): BakingView {
    const { scene } = this;
    const { ticket, slot } = pizza;
    const { x, y, angle } = SLOTS[slot]!;
    const { width } = sizeOf(angle);
    const picture = new PizzaPicture(scene, angle);
    const glow = addImage(scene, 'glow', 0, 4, (width * 1.18) / 196).setVisible(false);
    const halo = addImage(scene, 'gauge-late', 0, 0).setVisible(false);
    const smoke = Array.from({ length: SMOKE.puffs }, () =>
      addImage(scene, 'smoke', 0, 0).setVisible(false),
    );
    const gauge = addImage(scene, gaugeOf(pizza), 0, 0);
    const arc = scene.add.graphics();
    const needle = addImage(scene, 'needle', 0, 0);
    const offset = { x: width * 0.43, y: -width * 0.33 };
    const dial = scene.add.container(offset.x, offset.y, [
      halo,
      gauge,
      arc,
      ...addNumber(scene, ticket, 0, 0, 34),
      needle,
    ]);
    const root = this.own(
      scene.add.container(x, y, [glow, picture.root, ...smoke, dial]).setDepth(slot === 0 ? 2 : 1),
    );
    const center = { x: x + offset.x, y: y + offset.y };
    return {
      root,
      picture,
      glow,
      halo,
      smoke,
      gauge,
      arc,
      needle,
      center,
      signal: null,
      progress: -1,
    };
  }

  private takeOut(pizza: BakingPizza): void {
    const result = this.round.takeOut(pizza.id);
    const view = this.views.get(pizza);
    if (!result || !view) return;
    this.show(result, view.root);
    if (result === 'raw') {
      this.scene.tweens.add({
        targets: view.root,
        x: { from: view.root.x - 5, to: view.root.x },
        duration: 70,
        repeat: 2,
        onComplete: () => view.root.setX(SLOTS[pizza.slot]!.x),
      });
      return;
    }
    this.views.delete(pizza);
    for (const part of [view.glow, view.halo, ...view.smoke]) part.setVisible(false);
    if (result === 'burnt') {
      dropPizza(this.scene, view.root.setDepth(3));
      return;
    }
    sendPizza(this.scene, view.root, navX('finish'));
  }

  private show(result: TakeOutResult, { x, y }: Point): void {
    const color =
      result === 'hit' ? TEXT.goodLight : result === 'burnt' ? TEXT.badLight : TEXT.yellow;
    this.notice.show(t(`oven.${result}`), { x, y: y - 95 }, color);
  }
}
