import { FONT } from '../../src/scenes/look';
import { reviewKey, showResult } from '../../src/scenes/result';
import { icon, SliceScene } from '../gemeinsam/slicen';
import { run } from '../gemeinsam/start';

const GRAVITY = 0.0004;
const START_Y = 625;
const KINDS = ['tomato', 'mushroom', 'cheese', 'bacon'];
const OVEN_TOP = 582;
const OVEN_BOTTOM = 712;
const SLOT_Y = 650;
const PUSH_OUT = 40;
const slotX = (slot: number) => 54 + slot * 94;
const between = (min: number, max: number) => min + Math.random() * (max - min);

/** Ruhigerer Flug über die ganze Breite, der Ofen liegt quer über der Arbeitsfläche. */
class WideScene extends SliceScene {
  create() {
    this.ovenDepth = 3.5;
    this.sliceBottom = OVEN_TOP + 5;
    super.create();
    this.shovel.setDepth(3.5);
    this.add.rectangle(195, 346, 378, 480, 0x8f2a1a);
    const { round } = this;
    let wait = 300;
    let id = 0;
    let left = false;
    let untilMold = 6 + Math.floor(Math.random() * 5);
    round.spawn = (ms: number) => {
      wait -= ms;
      if (wait > 0) return;
      wait = between(1150, 1550);
      const count = 1 + Math.floor(Math.random() * 2);
      // Zwei zugleich fliegen in getrennten Hälften und kreuzen sich deshalb nicht.
      left = !left;
      for (let i = 0; i < count; i++) {
        const half = (i === 0) === left ? [50, 165] : [225, 340];
        const x = between(half[0]!, half[1]!);
        const target = between(half[0]!, half[1]!);
        const vy = Math.sqrt(2 * GRAVITY * (START_Y - between(170, 330)));
        const mold = untilMold-- <= 0;
        if (mold) untilMold = 6 + Math.floor(Math.random() * 5);
        round.falling.push({
          id: id++,
          kind: mold ? 'mold' : KINDS[Math.floor(Math.random() * 4)],
          column: -1,
          age: -i * 250,
          x,
          vx: (target - x) / ((2 * vy) / GRAVITY),
          vy,
          spin: between(-0.06, 0.06),
        });
      }
    };
  }

  drawOven() {
    this.add.rectangle(195, (OVEN_TOP + OVEN_BOTTOM) / 2, 390, OVEN_BOTTOM - OVEN_TOP, 0x4a3026).setDepth(3);
    for (let slot = 0; slot < 3; slot++) {
      this.add.rectangle(slotX(slot), 647, 90, 122, 0x77523e).setDepth(3);
      this.add.rectangle(slotX(slot), 674, 82, 3, 0xc29a80).setDepth(3);
      this.add
        .text(slotX(slot), 648, 'Ofen', { ...FONT, fontSize: '16px', color: '#c29a80' })
        .setOrigin(0.5)
        .setDepth(3);
    }
  }

  showFalling() {
    const current = new Set(this.round.falling.map((item: any) => item.id));
    for (const [id, view] of this.falling) {
      if (current.has(id)) continue;
      view.destroy();
      this.falling.delete(id);
    }
    for (const item of this.round.falling) {
      let view = this.falling.get(item.id);
      if (!view) {
        view = this.add
          .text(item.x, 900, icon(item.kind), { fontSize: '48px', resolution: 3 })
          .setOrigin(0.5)
          .setDepth(1);
        this.falling.set(item.id, view);
      }
      const t = Math.max(0, item.age);
      view.setPosition(item.x + item.vx * t, START_Y - item.vy * t + (GRAVITY * t * t) / 2);
      view.angle = item.spin * t;
    }
  }

  startPush(event: PointerEvent, point: any) {
    if (point.x > 289 || point.y < OVEN_TOP || point.y >= OVEN_BOTTOM) {
      // Schaufel ja, der alte senkrechte Ofen nicht mehr.
      return point.y > 612 && point.y < 712 ? super.startPush(event, point) : false;
    }
    const slot = Math.max(0, Math.min(2, Math.round((point.x - 54) / 94)));
    const pizza = this.round.oven.pizzas.find((other: any) => other.slot === slot);
    const last = this.lastOvenTap;
    if (!pizza) return last?.slot === slot && event.timeStamp - last.time <= 400;
    this.pushes.set(event.pointerId, {
      pizza,
      startX: point.x,
      startY: point.y,
      time: event.timeStamp,
      moved: 0,
    });
    return true;
  }

  movePush(pointer: number, { x, y }: any) {
    const push = this.pushes.get(pointer);
    const root = push && this.baking.get(push.pizza.id)?.root;
    if (!root) return;
    push.moved = Math.max(push.moved, Math.hypot(x - push.startX, y - push.startY));
    this.tweens.killTweensOf(root);
    root.setPosition(slotX(push.pizza.slot), SLOT_Y + Math.min(0, y - push.startY));
  }

  endPush(pointer: number, point: any) {
    const push = this.pushes.get(pointer);
    if (!push) return;
    if (point) this.movePush(pointer, point);
    this.pushes.delete(pointer);
    if (point && push.startY - point.y >= PUSH_OUT) return this.takeOut(push.pizza);
    if (point && push.moved <= 12) {
      const { id, slot } = push.pizza;
      const last = this.lastOvenTap;
      this.lastOvenTap = { id, slot, time: push.time };
      if (last?.id === id && push.time - last.time <= 400) return this.takeOut(push.pizza);
    }
    this.tweens.add({ targets: this.baking.get(push.pizza.id)?.root, y: SLOT_Y, duration: 150 });
  }

  bake(pizza: any) {
    super.bake(pizza);
    if (!pizza) return;
    const { root, arrow } = this.baking.get(pizza.id);
    // Symbol, Pfeil und Wunschzettel rücken zusammen, der Pfeil zeigt zum Kunden nach oben.
    root.list.slice(-7).forEach((part: any) => (part.y += part.y < 0 ? 9 : -2));
    arrow.setAngle(-90);
    this.tweens.killTweensOf(root);
    this.tweens.add({ targets: root, x: slotX(pizza.slot), y: SLOT_Y, duration: 180, ease: 'Quad.easeOut' });
  }

  takeOut(pizza: any) {
    const taken = this.round.oven.takeOut(pizza.id);
    const view = this.baking.get(pizza.id);
    if (!taken || !view) return;
    this.baking.delete(pizza.id);
    this.result = `${taken.sold ? 'sold' : 'failed'}:${taken.stage}`;
    this.tweens.killTweensOf(view.root);
    view.root.setDepth(6);
    this.tweens.add({
      targets: view.root,
      y: 80,
      x: 330,
      scale: 0.5,
      alpha: 0.2,
      duration: 320,
      ease: 'Quad.easeIn',
      onComplete: () => view.root.destroy(),
    });
    const review = reviewKey(taken.review);
    this.review = review;
    // Immer nur ein Ergebnis, rechts unter dem Bestellzettel. Dorthin fliegt auch die Pizza.
    if (this.shown?.active) {
      this.tweens.killTweensOf(this.shown);
      this.shown.destroy();
    }
    showResult(this, 378, 205, taken, pizza.order.stage, () => {
      if (this.review === review) this.review = '';
    });
    this.shown = this.children.list.at(-1);
  }
}

run(WideScene, 'C neu: ruhiger, Ofen quer', [
  'Boden vorbereiten und liegen lassen.',
  '<b>Wische</b> durch die bestellten Zutaten: Sie fallen auf die Pizza.',
  'Triff keinen Schimmel 🦠, sonst ist die Pizza verloren.',
  'Tippe auf die <b>Schaufel</b>: Die Pizza kommt in den Ofen.',
  'Fertige Pizza nach <b>oben</b> schieben oder doppelt antippen.',
]);
