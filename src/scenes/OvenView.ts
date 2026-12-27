import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../core/flight';
import { isDone, STAGE_MS, STAGES, stageOf, type BakingPizza, type Stage } from '../core/oven';
import type { Round, TakeOutResult } from '../core/round';
import { addImage, type ImageName } from '../images';
import { PIXELS, WIDTH } from '../screen';
import { t } from '../texts';
import {
  addNumber,
  GREEN,
  onLayer,
  ORANGE,
  RED,
  STAGE_TINT,
  TEXT,
  TITLE_FONT,
  addText,
} from './look';
import { createPizza, dropPizza, PIZZA_IMAGE_WIDTH, PIZZA_SIZE, sendPizza } from './pizza';
import { navX } from './StationNav';

/** Plätze im Ofen. Der erste liegt vorne und ist deshalb größer. */
const SLOTS = [
  { x: 168, y: 436, width: 174 },
  { x: 110, y: 312, width: 146 },
  { x: 274, y: 312, width: 146 },
] as const;
const GAUGE_RADIUS = 32;
const ARC_RADIUS = 24.6;
const FLAME_Y = 182;
const NOTE_MS = 900;

/** Ausschlag des Tachos in Grad, 0 ist oben. */
const angleOf = (progress: number) => -126 + (252 / STAGES.length) * progress;
/** Phaser misst Bögen im Bogenmaß von rechts aus. */
const radians = (progress: number) => ((angleOf(progress) - 90) * Math.PI) / 180;

interface BakingView {
  root: GameObjects.Container;
  base: GameObjects.Image;
  toppings: GameObjects.Image[];
  glow: GameObjects.Image;
  gauge: GameObjects.Image;
  arc: GameObjects.Graphics;
  needle: GameObjects.Image;
  /** Mitte des Tachos im Bild. */
  center: Point;
  stage: Stage | null;
  progress: number;
}

/** Der Ofen: drei Plätze, an jeder Pizza ein Tacho. Ein Tipp holt sie heraus. */
export class OvenView {
  readonly layer: GameObjects.Layer;
  /** Hinweis, der gerade zu sehen ist, für Browser-Tests. */
  note = '';
  private readonly own: ReturnType<typeof onLayer>;
  private readonly views = new Map<BakingPizza, BakingView>();
  private readonly fire: GameObjects.Image;
  private notice: GameObjects.Text | null = null;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
  ) {
    this.layer = scene.add.layer();
    this.own = onLayer(this.layer);
    this.own(addImage(scene, 'oven', WIDTH / 2, 315.5));
    this.fire = this.own(addImage(scene, 'fire', WIDTH / 2, FLAME_Y + 52).setOrigin(0.5, 1));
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
        const { x, y, width } = SLOTS[slot]!;
        const scale = width / PIZZA_IMAGE_WIDTH;
        const reach = {
          x: (PIZZA_SIZE.width / 2 + 8) * scale,
          y: (PIZZA_SIZE.height / 2 + 10) * scale,
        };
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
      this.updateStage(pizza, view);
      this.updateGauge(pizza, view);
    }
  }

  private updateStage(pizza: BakingPizza, view: BakingView): void {
    const stage = stageOf(pizza);
    if (view.stage === stage) return;
    view.stage = stage;
    view.base.setTexture(`pizza-${stage}` satisfies ImageName);
    for (const topping of view.toppings) topping.setTint(STAGE_TINT[stage]);
    const lit = isDone(pizza);
    const wish = pizza.ticket.customer.order.stage;
    view.glow.setVisible(lit);
    view.gauge.setTexture(`gauge-${wish}${lit ? '-lit' : ''}` satisfies ImageName);
  }

  private updateGauge(pizza: BakingPizza, view: BakingView): void {
    const progress = Math.min(STAGES.length, pizza.bakedMs / STAGE_MS);
    // Kleinere Schritte sieht man nicht, sie kosten aber Rechenzeit.
    if (Math.abs(progress - view.progress) < 0.02) return;
    view.progress = progress;
    const wish = STAGES.indexOf(pizza.ticket.customer.order.stage);
    const color = progress < wish ? ORANGE : progress < wish + 1 ? GREEN : RED;
    view.arc.clear().lineStyle(7, color);
    // Die gewünschte Stufe bleibt frei, damit sie immer zu sehen ist.
    for (const [from, to] of [
      [0, Math.min(progress, wish)],
      [wish + 1, progress],
    ] as const) {
      if (to <= from) continue;
      view.arc.beginPath().arc(0, 0, ARC_RADIUS, radians(from), radians(to)).strokePath();
    }
    const angle = radians(progress);
    view.needle.setPosition(Math.cos(angle) * ARC_RADIUS, Math.sin(angle) * ARC_RADIUS);
  }

  private create(pizza: BakingPizza): BakingView {
    const { scene } = this;
    const { ticket, slot, toppings: kinds } = pizza;
    const { x, y, width } = SLOTS[slot]!;
    const wish = ticket.customer.order.stage;
    const { root: food, base, toppings } = createPizza(scene, kinds);
    food.setPosition(0, 0).setScale(width / PIZZA_IMAGE_WIDTH);
    const glow = addImage(scene, 'glow', 0, 2, (width * 1.04) / 196).setVisible(false);
    const gauge = addImage(scene, `gauge-${wish}`, 0, 0);
    const arc = scene.add.graphics();
    const needle = addImage(scene, 'needle', 0, 0);
    const offset = { x: width * 0.38, y: -width * 0.29 };
    const dial = scene.add.container(offset.x, offset.y, [
      gauge,
      arc,
      ...addNumber(scene, ticket, 0, 0, 34),
      needle,
    ]);
    const root = this.own(
      scene.add.container(x, y, [glow, food, dial]).setDepth(slot === 0 ? 2 : 1),
    );
    const center = { x: x + offset.x, y: y + offset.y };
    return { root, base, toppings, glow, gauge, arc, needle, center, stage: null, progress: -1 };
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
    view.glow.setVisible(false);
    if (result === 'burnt') {
      dropPizza(this.scene, view.root.setDepth(3));
      return;
    }
    this.layer.remove(view.root);
    this.scene.add.existing(view.root);
    sendPizza(this.scene, view.root, navX('counter'));
  }

  /** Kurzer Hinweis über der Pizza. Ein neuer ersetzt ihn. */
  private show(result: TakeOutResult, { x, y }: Point): void {
    const { scene } = this;
    if (this.notice) {
      scene.tweens.killTweensOf(this.notice);
      this.notice.destroy();
    }
    this.note = t(`oven.${result}`);
    const color =
      result === 'hit' ? TEXT.goodLight : result === 'burnt' ? TEXT.badLight : TEXT.yellow;
    const notice = addText(scene, x, y - 95, this.note, 30, color)
      .setFontFamily(TITLE_FONT.fontFamily)
      .setStroke(TEXT.outline, 8)
      .setDepth(5);
    // Auch der längste Hinweis bleibt im Bild.
    const half = notice.width / 2 + 8;
    notice.setX(Math.min(WIDTH - half, Math.max(half, x)));
    this.notice = this.own(notice);
    scene.tweens.add({
      targets: notice,
      y: y - 115,
      alpha: { from: 1, to: 0, delay: NOTE_MS, duration: 250 },
      duration: 250,
      ease: 'Quad.easeOut',
      onComplete: () => {
        notice.destroy();
        if (this.notice !== notice) return;
        this.notice = null;
        this.note = '';
      },
    });
  }
}
