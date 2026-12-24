import type { GameObjects, Scene } from 'phaser';
import type { Point } from '../core/flight';
import { OVEN_SLOTS, stageOf, type BakingPizza, type Stage, type TakenOut } from '../core/oven';
import type { Round } from '../core/round';
import { t } from '../texts';
import { createBadge, FONT, PIZZA_SIZE, STAGE_LOOK, type StageBadge } from './look';
import { createPizza, type PizzaView } from './pizza';

const TOP = 582;
const BOTTOM = 712;
const SLOT_WIDTH = 94;
const FIRST_SLOT_X = 54;
const PIZZA_Y = 650;
/** Rechts vom letzten Platz liegt die Schaufel. */
const SHOVEL = { x: 336, y: 666, edge: 289, top: 618 };
/** So weit muss eine Pizza nach oben geschoben werden, um den Ofen zu verlassen. */
const PUSH_OUT = PIZZA_SIZE[0] / 2;
/** Bewegt sich der Finger weniger, ist es ein Tipp und kein Schieben. */
const TAP_SLOP = 12;
const DOUBLE_TAP_MS = 400;
const BLINK_MS = 1000;

const slotX = (slot: number) => FIRST_SLOT_X + slot * SLOT_WIDTH;

interface BakingView extends PizzaView {
  badge: StageBadge;
  arrow: GameObjects.Container;
  stage: Stage | null;
}

interface Push {
  pizza: BakingPizza;
  start: Point;
  time: number;
  /** Weiteste Entfernung vom Aufsetzpunkt. */
  moved: number;
}

/** Der Ofen quer über der Arbeitsfläche und daneben die Pizzaschaufel. */
export class OvenView {
  private readonly views = new Map<number, BakingView>();
  /** Pizzen, auf denen gerade ein Finger liegt. */
  private readonly pushes = new Map<number, Push>();
  /** Letzter Tipp auf eine Pizza. Die Zeit ist die des Aufsetzens. */
  private lastTap: { id: number; time: number } | null = null;
  private readonly shovel: GameObjects.Container;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
    private readonly onShovel: () => void,
    private readonly onServed: (pizza: BakingPizza, taken: TakenOut) => void,
  ) {
    const { add } = scene;
    const label = { ...FONT, fontSize: '16px', color: '#c29a80' };
    add.rectangle(195, (TOP + BOTTOM) / 2, 390, BOTTOM - TOP, 0x4a3026).setDepth(3);
    for (let slot = 0; slot < OVEN_SLOTS; slot++) {
      const x = slotX(slot);
      add.rectangle(x, 647, SLOT_WIDTH - 4, 122, 0x77523e).setDepth(3);
      add.rectangle(x, 674, SLOT_WIDTH - 12, 3, 0xc29a80).setDepth(3);
      add
        .text(x, PIZZA_Y - 2, t('play.oven'), label)
        .setOrigin(0.5)
        .setDepth(3);
    }
    this.shovel = add
      .container(SHOVEL.x, SHOVEL.y, [
        add.rectangle(0, 0, 86, 86, 0xffb36b).setStrokeStyle(3, 0xffe9c7),
        add.rectangle(0, 8, 9, 26, 0x8a5a33),
        add.ellipse(0, -18, 52, 36, 0xe3b778).setStrokeStyle(2, 0x8a5a33),
        add
          .text(0, 32, t('play.shovel'), { ...FONT, fontSize: '14px', color: '#5c150b' })
          .setOrigin(0.5),
      ])
      .setDepth(4);
  }

  /** Liefert true, wenn die Berührung der Schaufel oder einer Pizza gilt. */
  press(event: PointerEvent, point: Point): boolean {
    if (point.y < TOP || point.y >= BOTTOM) return false;
    if (point.x > SHOVEL.edge) {
      // Darüber ist nichts zu sehen, dort beginnt ein Wisch.
      if (point.y < SHOVEL.top) return false;
      this.useShovel();
      return true;
    }
    const slot = Math.min(
      OVEN_SLOTS - 1,
      Math.max(0, Math.round((point.x - FIRST_SLOT_X) / SLOT_WIDTH)),
    );
    const pizza = this.round.oven.pizzas.find((candidate) => candidate.slot === slot);
    if (!pizza) return false;
    if (![...this.pushes.values()].some((push) => push.pizza === pizza)) {
      this.pushes.set(event.pointerId, { pizza, start: point, time: event.timeStamp, moved: 0 });
    }
    return true;
  }

  move(pointer: number, { x, y }: Point): void {
    const push = this.pushes.get(pointer);
    const root = push && this.views.get(push.pizza.id)?.root;
    if (!push || !root) return;
    push.moved = Math.max(push.moved, Math.hypot(x - push.start.x, y - push.start.y));
    this.scene.tweens.killTweensOf(root);
    root.setPosition(slotX(push.pizza.slot), PIZZA_Y + Math.min(0, y - push.start.y));
  }

  /** Ohne Punkt ist das Loslassen verloren gegangen, dann kehrt die Pizza an ihren Platz zurück. */
  release(pointer: number, point: Point | null): void {
    const push = this.pushes.get(pointer);
    if (!push) return;
    if (point) this.move(pointer, point);
    this.pushes.delete(pointer);
    if (point && push.start.y - point.y >= PUSH_OUT) return this.serve(push.pizza);
    if (point && push.moved <= TAP_SLOP) {
      const { id } = push.pizza;
      const last = this.lastTap;
      this.lastTap = { id, time: push.time };
      if (last?.id === id && push.time - last.time <= DOUBLE_TAP_MS) return this.serve(push.pizza);
    }
    this.toSlot(push.pizza);
  }

  releaseAll(): void {
    for (const pointer of [...this.pushes.keys()]) this.release(pointer, null);
  }

  useShovel(): void {
    this.scene.tweens.killTweensOf(this.shovel);
    this.scene.tweens.add({ targets: this.shovel, scale: { from: 0.88, to: 1 }, duration: 140 });
    this.onShovel();
  }

  /** Die Pizza kommt von der Arbeitsfläche auf ihren Platz. */
  insert(pizza: BakingPizza): void {
    const { add } = this.scene;
    const view = createPizza(this.scene, pizza.toppings);
    const badge = createBadge(this.scene, -20, 36);
    // Zeigt nach oben zum Kunden.
    const arrow = add
      .container(18, 36, [
        add.rectangle(0, 7, 9, 20, 0xffe14d),
        add.triangle(0, -10, 0, 16, 24, 16, 12, 0, 0xffe14d),
      ])
      .setVisible(false);
    view.root.add([...badge.parts, arrow, ...this.createWish(pizza.order.stage)]);
    this.views.set(pizza.id, { ...view, badge, arrow, stage: null });
    this.toSlot(pizza);
  }

  update(): void {
    const { round, scene } = this;
    this.shovel.setAlpha(round.toppings.length > 0 && !round.lost ? 1 : 0.4);
    for (const pizza of round.oven.pizzas) {
      const view = this.views.get(pizza.id);
      const stage = stageOf(pizza);
      if (!view) continue;
      // Weich an und aus, einmal pro Sekunde.
      view.arrow.alpha = 0.55 + 0.45 * Math.cos((scene.time.now / BLINK_MS) * 2 * Math.PI);
      if (view.stage === stage) continue;
      view.stage = stage;
      const look = STAGE_LOOK[stage];
      view.dough.setFillStyle(look.dough);
      view.sauce.setFillStyle(look.sauce);
      for (const topping of view.toppings) topping.setTint(look.tint);
      view.arrow.setVisible(stage === pizza.order.stage);
      view.badge.show(stage);
    }
  }

  /** Plätze, an denen gerade ein Pfeil zu sehen ist, für Browser-Tests. */
  get arrows(): string {
    return this.round.oven.pizzas
      .filter((pizza) => this.views.get(pizza.id)?.arrow.visible)
      .map((pizza) => pizza.slot)
      .join(' ');
  }

  /** Kleiner Zettel über der Pizza mit der Backstufe, die ihr Kunde möchte. */
  private createWish(stage: Stage): GameObjects.GameObject[] {
    const { add } = this.scene;
    const badge = createBadge(this.scene, 28, -55, 10);
    badge.show(stage);
    return [
      add.rectangle(0, -55, 82, 26, 0xfff4dc),
      add
        .text(-38, -55, t('play.wish'), { ...FONT, fontSize: '12px', color: '#5c150b' })
        .setOrigin(0, 0.5),
      ...badge.parts,
    ];
  }

  private toSlot(pizza: BakingPizza): void {
    const root = this.views.get(pizza.id)?.root;
    if (!root) return;
    this.scene.tweens.add({
      targets: root,
      x: slotX(pizza.slot),
      y: PIZZA_Y,
      duration: 180,
      ease: 'Quad.easeOut',
      onComplete: () => root.setDepth(4),
    });
  }

  private serve(pizza: BakingPizza): void {
    const taken = this.round.oven.takeOut(pizza.id);
    const root = this.views.get(pizza.id)?.root;
    if (!taken || !root) return;
    this.views.delete(pizza.id);
    this.scene.tweens.killTweensOf(root);
    this.scene.tweens.add({
      targets: root.setDepth(6),
      x: 330,
      y: 80,
      scale: 0.5,
      alpha: 0.2,
      duration: 320,
      ease: 'Quad.easeIn',
      onComplete: () => root.destroy(),
    });
    this.onServed(pizza, taken);
  }
}
