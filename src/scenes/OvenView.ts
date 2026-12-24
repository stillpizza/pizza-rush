import type { GameObjects, Scene } from 'phaser';
import { DoubleTap, Press } from '../core/doubleTap';
import type { Point } from '../core/flight';
import { OVEN_SLOTS, stageOf, type BakingPizza, type Stage } from '../core/oven';
import type { Round, Served } from '../core/round';
import { t } from '../texts';
import { createBadge, FONT, PIZZA_SIZE, STAGE_LOOK, type StageBadge } from './look';
import { createPizza, PIZZA_SPOT, touchesPizza, type PizzaView } from './pizza';

const TOP = 582;
const BOTTOM = 712;
const SLOT_WIDTH = 94;
const FIRST_SLOT_X = 54;
const PIZZA_Y = 650;
/** Rechts vom letzten Platz liegt die Schaufel. */
const SHOVEL = { x: 336, y: 666, edge: 289, top: 618, bladeY: 648 };
const BLADE_SIZE = [52, 36] as const;
/** So weit muss eine Pizza nach oben geschoben werden, um den Ofen zu verlassen. */
const PUSH_OUT = PIZZA_SIZE[0] / 2;
const BLINK_MS = 1000;

export const slotX = (slot: number) => FIRST_SLOT_X + slot * SLOT_WIDTH;

interface BakingView extends PizzaView {
  badge: StageBadge;
  arrow: GameObjects.Container;
  stage: Stage | null;
}

/** Woran ein Finger gerade schiebt oder zieht. */
interface Push {
  target: BakingPizza | 'shovel';
  press: Press;
}

/** Der Ofen quer über der Arbeitsfläche und daneben die Pizzaschaufel. */
export class OvenView {
  private readonly views = new Map<number, BakingView>();
  private readonly pushes = new Map<number, Push>();
  private readonly doubleTap = new DoubleTap<Push['target']>();
  private readonly shovel: GameObjects.Container;
  private readonly shovelPlace: GameObjects.Container;

  constructor(
    private readonly scene: Scene,
    private readonly round: Round,
    /** Liefert true, wenn die Pizza in den Ofen gekommen ist. */
    private readonly onShovel: () => boolean,
    private readonly onServed: (pizza: BakingPizza, served: Served) => void,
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
      .container(SHOVEL.x, SHOVEL.bladeY, [
        add.rectangle(0, 26, 9, 26, 0x8a5a33),
        add.ellipse(0, 0, ...BLADE_SIZE, 0xe3b778).setStrokeStyle(2, 0x8a5a33),
      ])
      .setDepth(6);
    this.shovelPlace = add
      .container(SHOVEL.x, SHOVEL.y, [
        add.rectangle(0, 0, 86, 86, 0xffb36b).setStrokeStyle(3, 0xffe9c7),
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
      this.hold(event, 'shovel', point);
      return true;
    }
    const slot = Math.min(
      OVEN_SLOTS - 1,
      Math.max(0, Math.round((point.x - FIRST_SLOT_X) / SLOT_WIDTH)),
    );
    const pizza = this.round.oven.pizzas.find((candidate) => candidate.slot === slot);
    if (!pizza) return false;
    this.hold(event, pizza, point);
    return true;
  }

  move(pointer: number, point: Point): void {
    const push = this.pushes.get(pointer);
    if (!push) return;
    const { target, press } = push;
    press.move(point);
    if (target === 'shovel') {
      // Erst beim Ziehen, sonst zuckt sie bei jedem Tipp zum Finger.
      if (press.isTap) return;
      this.scene.tweens.killTweensOf(this.shovel);
      if (touchesPizza(this.shovel, point, BLADE_SIZE)) this.onShovel();
      this.shovel.setPosition(point.x, point.y);
      return;
    }
    const root = this.views.get(target.id)?.root;
    if (!root) return;
    this.scene.tweens.killTweensOf(root);
    root.setPosition(slotX(target.slot), PIZZA_Y + Math.min(0, point.y - press.start.y));
  }

  /** Ohne Punkt ist das Loslassen verloren gegangen, dann kehrt alles an seinen Platz zurück. */
  release(pointer: number, point: Point | null): void {
    const push = this.pushes.get(pointer);
    if (!push) return;
    if (point) this.move(pointer, point);
    this.pushes.delete(pointer);
    const { target, press } = push;
    const twice = point !== null && press.isTap && this.doubleTap.tap(target, press.time);
    if (target === 'shovel') {
      if (twice) this.useShovel();
      else this.returnShovel();
    } else if (twice || (point && press.start.y - point.y >= PUSH_OUT)) this.serve(target);
    else this.toSlot(target);
  }

  releaseAll(): void {
    for (const pointer of [...this.pushes.keys()]) this.release(pointer, null);
  }

  /** Ohne Ziehen: Die Schaufel holt die Pizza selbst. */
  useShovel(): void {
    if (this.onShovel() && !this.isHeld('shovel')) {
      this.scene.tweens.killTweensOf(this.shovel);
      this.shovel.setPosition(PIZZA_SPOT.x, PIZZA_SPOT.y);
    }
    this.returnShovel();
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
    const ready = round.toppings.length > 0 && !round.lost;
    this.shovelPlace.setAlpha(ready ? 1 : 0.4);
    this.shovel.setAlpha(ready || this.shovel.x !== SHOVEL.x ? 1 : 0.4);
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

  private isHeld(target: Push['target']): boolean {
    return [...this.pushes.values()].some((push) => push.target === target);
  }

  /** Ein zweiter Finger am selben Ziel zählt nicht. */
  private hold(event: PointerEvent, target: Push['target'], point: Point): void {
    if (this.isHeld(target)) return;
    this.pushes.set(event.pointerId, { target, press: new Press(point, event.timeStamp) });
  }

  private returnShovel(): void {
    if (this.isHeld('shovel')) return;
    this.scene.tweens.add({
      targets: this.shovel,
      x: SHOVEL.x,
      y: SHOVEL.bladeY,
      duration: 180,
      ease: 'Quad.easeOut',
    });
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
    const served = this.round.serve(pizza.id);
    const root = this.views.get(pizza.id)?.root;
    if (!served || !root) return;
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
    this.onServed(pizza, served);
  }
}
